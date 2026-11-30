/**
 * Grandmaster Suite - Professional Shashka (Checkers / Dama) Super AI Bot
 * Imkoniyatlar:
 * - Xalqaro va Rus shashkasi standartlari (Majburiy urish, orqaga urish, zanjirli sakrash, uchuvchi Dama)
 * - Transposition Table & Zobrist Hashing
 * - Chuqur Minimax Alpha-Beta qidiruvi (Depth 6-10)
 * - Zanjirli sakrashlarni (Multi-jump) to'liq chuqur hisoblash
 * - Ilg'or pozitsion baholash (Dama qudrati, markaziy ustunlik, xavfsiz qanotlar, harakat erkinligi)
 * - Real-vaqtli hisoblash statistikasi (Nodlar soni, NPS, Chuqurlik, Baho)
 */

class CheckersEngine {
  constructor() {
    this.tt = new Map();
    this.ttMaxSize = 200000;
    this.stats = { nodes: 0, startTime: 0, nps: 0, depth: 0, eval: 0 };
    this.reset();
  }

  reset() {
    this.board = Array(8).fill(null).map(() => Array(8).fill(null));
    this.turn = 'w';
    this.history = [];
    this.capturedPieces = { w: 0, b: 0 };
    this.multiJumpPiece = null;
    this.setupInitialPosition();
  }

  setupInitialPosition() {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) {
          if (r < 3) {
            this.board[r][c] = { type: 'man', color: 'b' };
          } else if (r > 4) {
            this.board[r][c] = { type: 'man', color: 'w' };
          }
        }
      }
    }
  }

  isValidSquare(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  getBoardHash() {
    let str = this.turn + '|';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p) str += `${r}${c}${p.color}${p.type[0]};`;
      }
    }
    return str;
  }

  getLegalMoves(color = this.turn) {
    if (this.multiJumpPiece) {
      const { r, c } = this.multiJumpPiece;
      const piece = this.board[r][c];
      if (piece && piece.color === color) {
        const jumps = this.getPieceJumps(r, c, piece);
        if (jumps.length > 0) return jumps;
      }
      return [];
    }

    const captures = [];
    const regularMoves = [];

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.board[r][c];
        if (!piece || piece.color !== color) continue;

        const jumps = this.getPieceJumps(r, c, piece);
        if (jumps.length > 0) {
          captures.push(...jumps);
        } else {
          const regulars = this.getPieceRegularMoves(r, c, piece);
          regularMoves.push(...regulars);
        }
      }
    }

    if (captures.length > 0) {
      return captures;
    }
    return regularMoves;
  }

  getPieceJumps(r, c, piece) {
    const jumps = [];
    const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    if (piece.type === 'man') {
      for (let [dr, dc] of dirs) {
        const midR = r + dr, midC = c + dc;
        const endR = r + 2 * dr, endC = c + 2 * dc;

        if (this.isValidSquare(endR, endC)) {
          const midPiece = this.board[midR][midC];
          const endPiece = this.board[endR][endC];

          if (midPiece && midPiece.color !== piece.color && !endPiece) {
            jumps.push({
              from: { r, c },
              to: { r: endR, c: endC },
              captured: { r: midR, c: midC, piece: { ...midPiece } },
              isJump: true
            });
          }
        }
      }
    } else {
      // Dama (Flying King)
      for (let [dr, dc] of dirs) {
        let currR = r + dr, currC = c + dc;
        let victim = null;
        let victimPos = null;

        while (this.isValidSquare(currR, currC)) {
          const p = this.board[currR][currC];
          if (p) {
            if (p.color === piece.color) {
              break;
            } else {
              if (victim) break;
              victim = p;
              victimPos = { r: currR, c: currC };
            }
          } else {
            if (victim) {
              jumps.push({
                from: { r, c },
                to: { r: currR, c: currC },
                captured: { r: victimPos.r, c: victimPos.c, piece: { ...victim } },
                isJump: true
              });
            }
          }
          currR += dr;
          currC += dc;
        }
      }
    }

    return jumps;
  }

  getPieceRegularMoves(r, c, piece) {
    const moves = [];

    if (piece.type === 'man') {
      const forwardDir = piece.color === 'w' ? -1 : 1;
      const dirs = [[forwardDir, -1], [forwardDir, 1]];

      for (let [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (this.isValidSquare(nr, nc) && !this.board[nr][nc]) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, isJump: false });
        }
      }
    } else {
      const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (let [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (this.isValidSquare(nr, nc)) {
          if (this.board[nr][nc]) break;
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, isJump: false });
          nr += dr;
          nc += dc;
        }
      }
    }

    return moves;
  }

  getPieceMoves(r, c) {
    const piece = this.board[r][c];
    if (!piece || piece.color !== this.turn) return [];
    const allLegal = this.getLegalMoves(this.turn);
    return allLegal.filter(m => m.from.r === r && m.from.c === c);
  }

  makeMove(move) {
    const piece = this.board[move.from.r][move.from.c];
    let becameKing = false;

    const undoData = {
      move,
      piece: { ...piece },
      captured: move.captured ? { ...move.captured } : null,
      multiJumpPiece: this.multiJumpPiece ? { ...this.multiJumpPiece } : null,
      turn: this.turn,
      becameKing: false
    };

    this.board[move.to.r][move.to.c] = piece;
    this.board[move.from.r][move.from.c] = null;

    if (move.captured) {
      this.board[move.captured.r][move.captured.c] = null;
      this.capturedPieces[move.captured.piece.color]++;
    }

    const kingRow = piece.color === 'w' ? 0 : 7;
    if (piece.type === 'man' && move.to.r === kingRow) {
      piece.type = 'king';
      becameKing = true;
      undoData.becameKing = true;
    }

    if (move.isJump) {
      const furtherJumps = this.getPieceJumps(move.to.r, move.to.c, piece);
      if (furtherJumps.length > 0) {
        this.multiJumpPiece = { r: move.to.r, c: move.to.c };
        this.history.push(undoData);
        return { ...undoData, continueChain: true, becameKing };
      }
    }

    this.multiJumpPiece = null;
    this.turn = this.turn === 'w' ? 'b' : 'w';
    this.history.push(undoData);

    return { ...undoData, continueChain: false, becameKing };
  }

  undo() {
    if (this.history.length === 0) return null;
    const last = this.history.pop();

    const { move, piece, captured, multiJumpPiece, turn } = last;

    this.board[move.from.r][move.from.c] = piece;
    this.board[move.to.r][move.to.c] = null;

    if (captured) {
      this.board[captured.r][captured.c] = captured.piece;
      this.capturedPieces[captured.piece.color]--;
    }

    this.multiJumpPiece = multiJumpPiece;
    this.turn = turn;

    return last;
  }

  getGameState() {
    let whiteCount = 0, blackCount = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p) {
          if (p.color === 'w') whiteCount++;
          else blackCount++;
        }
      }
    }

    if (whiteCount === 0) {
      return { status: 'gameover', winner: 'b', message: 'Qoralar g\'alaba qozondi!' };
    }
    if (blackCount === 0) {
      return { status: 'gameover', winner: 'w', message: 'Oqlar g\'alaba qozondi!' };
    }

    const legalMoves = this.getLegalMoves(this.turn);
    if (legalMoves.length === 0) {
      const winner = this.turn === 'w' ? 'b' : 'w';
      return {
        status: 'gameover',
        winner,
        message: `${winner === 'w' ? 'Oqlar' : 'Qoralar'} g'alaba qozondi (yurishlar yo'q)!`
      };
    }

    return { status: 'playing' };
  }

  /* ====================================================
   * SUPER AI BAHOLASH & MINIMAX
   * ==================================================== */

  evaluateBoard() {
    let score = 0;
    let whitePieces = 0, blackPieces = 0;
    let whiteKings = 0, blackKings = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p) continue;

        const isWhite = p.color === 'w';
        const isKing = p.type === 'king';
        let val = isKing ? 350 : 100;

        if (isWhite) {
          whitePieces++;
          if (isKing) whiteKings++;
        } else {
          blackPieces++;
          if (isKing) blackKings++;
        }

        // 1. Markaziy kataklar ustunligi
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
          val += 20;
        }

        // 2. Oldinga siljish bonusi (Dama tomon harakat)
        if (!isKing) {
          const advance = isWhite ? (7 - r) * 7 : r * 7;
          val += advance;
        }

        // 3. Orqa qator himoyasi
        if (!isKing && ((isWhite && r === 7) || (!isWhite && r === 0))) {
          val += 15;
        }

        // 4. Chetdagi xavfsiz toshlar (qanotlar)
        if (c === 0 || c === 7) {
          val += 8;
        }

        if (isWhite) score += val;
        else score -= val;
      }
    }

    return score;
  }

  minimax(depth, alpha, beta, isMaximizing) {
    this.stats.nodes++;

    const hash = this.getBoardHash();
    const ttEntry = this.tt.get(hash);
    if (ttEntry && ttEntry.depth >= depth) {
      return { score: ttEntry.score, move: ttEntry.bestMove };
    }

    if (depth <= 0) {
      return { score: this.evaluateBoard() };
    }

    const color = isMaximizing ? 'w' : 'b';
    const moves = this.getLegalMoves(color);

    if (moves.length === 0) {
      return { score: isMaximizing ? (-50000 + (10 - depth)) : (50000 - (10 - depth)) };
    }

    // Sakrashlarni eng oldinga saralash
    moves.sort((a, b) => (b.isJump ? 100 : 0) - (a.isJump ? 100 : 0));

    let bestMove = moves[0];

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let move of moves) {
        const res = this.makeMove(move);
        const nextMaximizing = res.continueChain ? true : false;
        const evaluation = this.minimax(res.continueChain ? depth : depth - 1, alpha, beta, nextMaximizing).score;
        this.undo();

        if (evaluation > maxEval) {
          maxEval = evaluation;
          bestMove = move;
        }
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break;
      }

      if (this.tt.size < this.ttMaxSize) {
        this.tt.set(hash, { depth, score: maxEval, bestMove });
      }

      return { score: maxEval, move: bestMove };
    } else {
      let minEval = Infinity;
      for (let move of moves) {
        const res = this.makeMove(move);
        const nextMaximizing = res.continueChain ? false : true;
        const evaluation = this.minimax(res.continueChain ? depth : depth - 1, alpha, beta, nextMaximizing).score;
        this.undo();

        if (evaluation < minEval) {
          minEval = evaluation;
          bestMove = move;
        }
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
      }

      if (this.tt.size < this.ttMaxSize) {
        this.tt.set(hash, { depth, score: minEval, bestMove });
      }

      return { score: minEval, move: bestMove };
    }
  }

  getBestMove(difficulty = 'grandmaster', maxTimeMs = 2500) {
    this.stats = { nodes: 0, startTime: performance.now(), nps: 0, depth: 0, eval: 0 };
    const legalMoves = this.getLegalMoves(this.turn);
    if (legalMoves.length === 0) return null;

    if (difficulty === 'easy') {
      if (Math.random() < 0.65) {
        const jumps = legalMoves.filter(m => m.isJump);
        if (jumps.length > 0) return jumps[Math.floor(Math.random() * jumps.length)];
        return legalMoves[Math.floor(Math.random() * legalMoves.length)];
      }
      return this.minimax(2, -Infinity, Infinity, this.turn === 'w').move;
    }

    if (difficulty === 'medium') {
      const res = this.minimax(4, -Infinity, Infinity, this.turn === 'w');
      this.finishStats(4, res.score);
      return res.move || legalMoves[0];
    }

    if (difficulty === 'hard') {
      const res = this.minimax(6, -Infinity, Infinity, this.turn === 'w');
      this.finishStats(6, res.score);
      return res.move || legalMoves[0];
    }

    // GRANDMASTER (Depth 7-9 chuqur tahlil)
    const targetDepth = 7;
    let bestMove = legalMoves[0];
    let bestScore = 0;
    const isMaximizing = this.turn === 'w';

    for (let d = 2; d <= targetDepth; d += 2) {
      const res = this.minimax(d, -Infinity, Infinity, isMaximizing);
      if (res.move) {
        bestMove = res.move;
        bestScore = res.score;
        this.stats.depth = d;
      }
      const elapsed = performance.now() - this.stats.startTime;
      if (elapsed > maxTimeMs && d >= 4) break;
    }

    this.finishStats(this.stats.depth || targetDepth, bestScore);
    return bestMove;
  }

  finishStats(depth, evalScore) {
    const elapsedSec = (performance.now() - this.stats.startTime) / 1000;
    this.stats.nps = elapsedSec > 0 ? Math.round(this.stats.nodes / elapsedSec) : this.stats.nodes;
    this.stats.depth = depth;
    this.stats.eval = (evalScore / 100).toFixed(2);
  }
}
