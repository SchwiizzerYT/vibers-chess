/**
 * Grandmaster Suite - Professional Shashka (Checkers / Dama) Dvigateli & AI Bot
 * Xalqaro / Rus shashkasi qoidalari:
 * - 8x8 qora kataklar, 12 tadan tosh
 * - Oddiy toshlar oldinga yuradi, orqaga va oldinga uradi
 * - Urish majburiy (Mandatory capture)
 * - Ko'p bosqichli sakrash (Multi-jump / chain capture)
 * - Oxirgi qatorda Dama (King) ga aylanish
 * - Dama diagonallarda uzoq masofaga yurish va urish imkoniyati (Flying King)
 * - Minimax Alpha-Beta AI (Oson, O'rtacha, Qiyin)
 */

class CheckersEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = Array(8).fill(null).map(() => Array(8).fill(null));
    this.turn = 'w'; // 'w' - Oqlar, 'b' - Qoralar
    this.history = [];
    this.capturedPieces = { w: 0, b: 0 };
    this.multiJumpPiece = null; // Zanjirli urish davom etayotgan tosh koordinatasi: { r, c } yoki null
    this.setupInitialPosition();
  }

  setupInitialPosition() {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        // Faqat qora kataklar (r + c toq)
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

  clone() {
    const copy = new CheckersEngine();
    copy.board = this.board.map(row => row.map(cell => cell ? { ...cell } : null));
    copy.turn = this.turn;
    copy.capturedPieces = { ...this.capturedPieces };
    copy.multiJumpPiece = this.multiJumpPiece ? { ...this.multiJumpPiece } : null;
    return copy;
  }

  isValidSquare(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  // Barcha qonuniy yurishlar (urish majburiyligini inobatga oladi)
  getLegalMoves(color = this.turn) {
    // Agar ko'p bosqichli sakrash davom etayotgan bo'lsa, faqat o'sha tosh yana urishi mumkin
    if (this.multiJumpPiece) {
      const { r, c } = this.multiJumpPiece;
      const piece = this.board[r][c];
      if (piece && piece.color === color) {
        const jumps = this.getPieceJumps(r, c, piece);
        if (jumps.length > 0) return jumps;
      }
      // Agar boshqa sakray olmasa, navbat tugaydi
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

    // Urish majburiy qoidasi: agar zarba mavjud bo'lsa, faqat urishlar qonuniy
    if (captures.length > 0) {
      return captures;
    }
    return regularMoves;
  }

  // Bitta figura uchun urish (sakrash) harakatlarini topish
  getPieceJumps(r, c, piece) {
    const jumps = [];
    const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    if (piece.type === 'man') {
      // Oddiy tosh barcha 4 yo'nalishda qo'shni raqib toshi ustidan sakrashi mumkin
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
      // Dama (Uchuvchi Dama - Flying King)
      for (let [dr, dc] of dirs) {
        let currR = r + dr, currC = c + dc;
        let victim = null;
        let victimPos = null;

        while (this.isValidSquare(currR, currC)) {
          const p = this.board[currR][currC];
          if (p) {
            if (p.color === piece.color) {
              break; // o'zimizning tosh yo'lni to'sdi
            } else {
              if (victim) {
                break; // ketma-ket ikkita raqib toshi ustidan bitta harakatda sakrab bo'lmaydi
              }
              victim = p;
              victimPos = { r: currR, c: currC };
            }
          } else {
            // Katak bo'sh
            if (victim) {
              // Raqib toshidan keyingi bo'sh katakka sakrash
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

  // Bitta figura uchun oddiy yurishlar (urmasdan)
  getPieceRegularMoves(r, c, piece) {
    const moves = [];

    if (piece.type === 'man') {
      // Oqlar yuqoriga (r - 1), Qoralar pastga (r + 1)
      const forwardDir = piece.color === 'w' ? -1 : 1;
      const dirs = [[forwardDir, -1], [forwardDir, 1]];

      for (let [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (this.isValidSquare(nr, nc) && !this.board[nr][nc]) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, isJump: false });
        }
      }
    } else {
      // Dama: barcha 4 yo'nalish bo'ylab ixtiyoriycha masofaga yuradi
      const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      for (let [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (this.isValidSquare(nr, nc)) {
          if (this.board[nr][nc]) break; // to'siq
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, isJump: false });
          nr += dr;
          nc += dc;
        }
      }
    }

    return moves;
  }

  // Tanlangan katakdagi figura uchun mumkin bo'lgan harakatlar
  getPieceMoves(r, c) {
    const piece = this.board[r][c];
    if (!piece || piece.color !== this.turn) return [];
    const allLegal = this.getLegalMoves(this.turn);
    return allLegal.filter(m => m.from.r === r && m.from.c === c);
  }

  // Harakatni amalga oshirish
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

    // Toshni ko'chirish
    this.board[move.to.r][move.to.c] = piece;
    this.board[move.from.r][move.from.c] = null;

    // Agar raqib toshi urilgan bo'lsa
    if (move.captured) {
      this.board[move.captured.r][move.captured.c] = null;
      this.capturedPieces[move.captured.piece.color]++;
    }

    // Dama (King) ga aylanish tekshiruvi
    const kingRow = piece.color === 'w' ? 0 : 7;
    if (piece.type === 'man' && move.to.r === kingRow) {
      piece.type = 'king';
      becameKing = true;
      undoData.becameKing = true;
    }

    // Ko'p bosqichli sakrash bormi?
    if (move.isJump) {
      // Dama bo'lmagan bo'lsa yoki hatto yangi dama ham xalqaro qoidalarga ko'ra sakrashi mumkin
      const furtherJumps = this.getPieceJumps(move.to.r, move.to.c, piece);
      if (furtherJumps.length > 0) {
        this.multiJumpPiece = { r: move.to.r, c: move.to.c };
        this.history.push(undoData);
        return { ...undoData, continueChain: true, becameKing };
      }
    }

    // Navbatni raqibga o'tkazish
    this.multiJumpPiece = null;
    this.turn = this.turn === 'w' ? 'b' : 'w';
    this.history.push(undoData);

    return { ...undoData, continueChain: false, becameKing };
  }

  // Harakatni bekor qilish (Undo)
  undo() {
    if (this.history.length === 0) return null;
    const last = this.history.pop();

    const { move, piece, captured, multiJumpPiece, turn, becameKing } = last;

    // Toshni qaytarish
    this.board[move.from.r][move.from.c] = piece;
    this.board[move.to.r][move.to.c] = null;

    // Urilgan toshni qaytarish
    if (captured) {
      this.board[captured.r][captured.c] = captured.piece;
      this.capturedPieces[captured.piece.color]--;
    }

    this.multiJumpPiece = multiJumpPiece;
    this.turn = turn;

    return last;
  }

  // O'yin holati (G'alaba, mag'lubiyat, durang)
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

  /* ----------------------------------------------------
   * AI & Minimax Algoritmi (Shashka)
   * ---------------------------------------------------- */

  evaluateBoard() {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p) continue;

        let val = p.type === 'king' ? 300 : 100;

        // Pozitsion ustunlik:
        // 1. Markaziy kataklarni egallash
        if (c >= 2 && c <= 5 && r >= 2 && r <= 5) {
          val += 15;
        }

        // 2. Oddiy toshlar uchun Dama tomon yaqinlashish
        if (p.type === 'man') {
          const advance = p.color === 'w' ? (7 - r) * 6 : r * 6;
          val += advance;
        }

        // 3. Orqa qatordagi himoya toshlari
        if (p.type === 'man' && (p.color === 'w' && r === 7 || p.color === 'b' && r === 0)) {
          val += 10;
        }

        if (p.color === 'w') {
          score += val;
        } else {
          score -= val;
        }
      }
    }
    return score;
  }

  minimax(depth, alpha, beta, isMaximizing) {
    if (depth === 0) {
      return { score: this.evaluateBoard() };
    }

    const color = isMaximizing ? 'w' : 'b';
    const moves = this.getLegalMoves(color);

    if (moves.length === 0) {
      return { score: isMaximizing ? -50000 + (4 - depth) : 50000 - (4 - depth) };
    }

    // Sakrashlarni oldinga saralash
    moves.sort((a, b) => (b.isJump ? 1 : 0) - (a.isJump ? 1 : 0));

    let bestMove = null;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let move of moves) {
        const res = this.makeMove(move);
        // Agar zanjirli urish davom etsa, yana o'sha o'yinchi navbati bo'ladi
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
      return { score: minEval, move: bestMove };
    }
  }

  getBestMove(difficulty = 'medium') {
    const legalMoves = this.getLegalMoves(this.turn);
    if (legalMoves.length === 0) return null;

    if (difficulty === 'easy') {
      if (Math.random() < 0.6) {
        const jumps = legalMoves.filter(m => m.isJump);
        if (jumps.length > 0) return jumps[Math.floor(Math.random() * jumps.length)];
        return legalMoves[Math.floor(Math.random() * legalMoves.length)];
      }
    }

    const depth = difficulty === 'hard' ? 4 : 2;
    const isMaximizing = this.turn === 'w';
    const result = this.minimax(depth, -Infinity, Infinity, isMaximizing);

    return result.move || legalMoves[Math.floor(Math.random() * legalMoves.length)];
  }
}
