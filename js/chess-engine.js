/**
 * Grandmaster Suite - Professional Shaxmat Dvigateli & AI Bot
 * To'liq qoidalar: oddiy yurishlar, urish, rokirovka, en passant, promotion,
 * shox, mot, pat, undo, va Minimax Alpha-Beta AI.
 */

// Piece-Square Tables (PST) oq figuralar uchun (qora uchun teskari o'giriladi)
const PST = {
  p: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
  ],
  n: [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
  ],
  b: [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10, 10, 10, 10, 10, 10, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20]
  ],
  r: [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [5, 10, 10, 10, 10, 10, 10,  5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [0,  0,  0,  5,  5,  0,  0,  0]
  ],
  q: [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [-5,  0,  5,  5,  5,  5,  0, -5],
    [0,  0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20]
  ],
  k: [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [20, 20,  0,  0,  0,  0, 20, 20],
    [20, 30, 10,  0,  0, 10, 30, 20]
  ]
};

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

class ChessEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = Array(8).fill(null).map(() => Array(8).fill(null));
    this.turn = 'w';
    this.castling = {
      w: { k: true, q: true },
      b: { k: true, q: true }
    };
    this.enPassant = null; // { r, c }
    this.halfMoves = 0;
    this.fullMoves = 1;
    this.history = []; // harakatlar tarixi
    this.capturedPieces = { w: [], b: [] };

    this.setupInitialPosition();
  }

  setupInitialPosition() {
    const backRow = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let c = 0; c < 8; c++) {
      this.board[0][c] = { type: backRow[c], color: 'b' };
      this.board[1][c] = { type: 'p', color: 'b' };
      this.board[6][c] = { type: 'p', color: 'w' };
      this.board[7][c] = { type: backRow[c], color: 'w' };
    }
  }

  clone() {
    const copy = new ChessEngine();
    copy.board = this.board.map(row => row.map(cell => cell ? { ...cell } : null));
    copy.turn = this.turn;
    copy.castling = {
      w: { ...this.castling.w },
      b: { ...this.castling.b }
    };
    copy.enPassant = this.enPassant ? { ...this.enPassant } : null;
    copy.halfMoves = this.halfMoves;
    copy.fullMoves = this.fullMoves;
    return copy;
  }

  // Katak doska ichidami?
  isValidSquare(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  // Shoh joylashgan katakni topish
  findKing(color) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.board[r][c];
        if (piece && piece.type === 'k' && piece.color === color) {
          return { r, c };
        }
      }
    }
    return null;
  }

  // Berilgan katak raqib zarbasi ostidami?
  isSquareAttacked(r, c, byColor) {
    // 1. Piyoda zarbasi
    const pawnDir = byColor === 'w' ? 1 : -1;
    const pawnCols = [c - 1, c + 1];
    for (let pc of pawnCols) {
      const pr = r + pawnDir;
      if (this.isValidSquare(pr, pc)) {
        const p = this.board[pr][pc];
        if (p && p.color === byColor && p.type === 'p') return true;
      }
    }

    // 2. Ot zarbasi
    const knightMoves = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (let [dr, dc] of knightMoves) {
      const nr = r + dr, nc = c + dc;
      if (this.isValidSquare(nr, nc)) {
        const p = this.board[nr][nc];
        if (p && p.color === byColor && p.type === 'n') return true;
      }
    }

    // 3. Shoh zarbasi (qo'shni kataklar)
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = r + dr, kc = c + dc;
        if (this.isValidSquare(kr, kc)) {
          const p = this.board[kr][kc];
          if (p && p.color === byColor && p.type === 'k') return true;
        }
      }
    }

    // 4. To'g'ri chiziqlar (Rux & Farzin)
    const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let [dr, dc] of straightDirs) {
      let currR = r + dr, currC = c + dc;
      while (this.isValidSquare(currR, currC)) {
        const p = this.board[currR][currC];
        if (p) {
          if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
          break; // yo'l to'sildi
        }
        currR += dr;
        currC += dc;
      }
    }

    // 5. Diagonallar (Fil & Farzin)
    const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (let [dr, dc] of diagDirs) {
      let currR = r + dr, currC = c + dc;
      while (this.isValidSquare(currR, currC)) {
        const p = this.board[currR][currC];
        if (p) {
          if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
          break;
        }
        currR += dr;
        currC += dc;
      }
    }

    return false;
  }

  // Berilgan rangdagi shoh shox ostidami?
  isCheck(color = this.turn) {
    const kingPos = this.findKing(color);
    if (!kingPos) return false;
    const opponent = color === 'w' ? 'b' : 'w';
    return this.isSquareAttacked(kingPos.r, kingPos.c, opponent);
  }

  // Barcha psevdo-qonuniy harakatlarni hisoblash
  generatePseudoMoves(color = this.turn) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.board[r][c];
        if (!piece || piece.color !== color) continue;

        switch (piece.type) {
          case 'p':
            this.generatePawnMoves(r, c, color, moves);
            break;
          case 'n':
            this.generateKnightMoves(r, c, color, moves);
            break;
          case 'b':
            this.generateSlidingMoves(r, c, color, [[-1, -1], [-1, 1], [1, -1], [1, 1]], moves);
            break;
          case 'r':
            this.generateSlidingMoves(r, c, color, [[-1, 0], [1, 0], [0, -1], [0, 1]], moves);
            break;
          case 'q':
            this.generateSlidingMoves(r, c, color, [
              [-1, -1], [-1, 1], [1, -1], [1, 1],
              [-1, 0], [1, 0], [0, -1], [0, 1]
            ], moves);
            break;
          case 'k':
            this.generateKingMoves(r, c, color, moves);
            break;
        }
      }
    }
    return moves;
  }

  generatePawnMoves(r, c, color, moves) {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    const promoRow = color === 'w' ? 0 : 7;

    // 1 qadam oldinga
    const nextR = r + dir;
    if (this.isValidSquare(nextR, c) && !this.board[nextR][c]) {
      if (nextR === promoRow) {
        ['q', 'r', 'b', 'n'].forEach(promo => {
          moves.push({ from: { r, c }, to: { r: nextR, c }, promotion: promo });
        });
      } else {
        moves.push({ from: { r, c }, to: { r: nextR, c } });

        // 2 qadam oldinga (faqat boshlang'ich qatorda)
        const doubleR = r + 2 * dir;
        if (r === startRow && !this.board[doubleR][c]) {
          moves.push({ from: { r, c }, to: { r: doubleR, c }, isDoublePawn: true });
        }
      }
    }

    // Urishlar (diagonal)
    const attackCols = [c - 1, c + 1];
    for (let ac of attackCols) {
      if (this.isValidSquare(nextR, ac)) {
        const target = this.board[nextR][ac];
        if (target && target.color !== color) {
          if (nextR === promoRow) {
            ['q', 'r', 'b', 'n'].forEach(promo => {
              moves.push({ from: { r, c }, to: { r: nextR, c: ac }, capture: target.type, promotion: promo });
            });
          } else {
            moves.push({ from: { r, c }, to: { r: nextR, c: ac }, capture: target.type });
          }
        }
        // En Passant
        if (this.enPassant && this.enPassant.r === nextR && this.enPassant.c === ac) {
          moves.push({ from: { r, c }, to: { r: nextR, c: ac }, isEnPassant: true, capture: 'p' });
        }
      }
    }
  }

  generateKnightMoves(r, c, color, moves) {
    const deltas = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (let [dr, dc] of deltas) {
      const nr = r + dr, nc = c + dc;
      if (this.isValidSquare(nr, nc)) {
        const dest = this.board[nr][nc];
        if (!dest) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc } });
        } else if (dest.color !== color) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: dest.type });
        }
      }
    }
  }

  generateSlidingMoves(r, c, color, dirs, moves) {
    for (let [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (this.isValidSquare(nr, nc)) {
        const dest = this.board[nr][nc];
        if (!dest) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc } });
        } else {
          if (dest.color !== color) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: dest.type });
          }
          break; // boshqa o'tolmaydi
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  generateKingMoves(r, c, color, moves) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (this.isValidSquare(nr, nc)) {
          const dest = this.board[nr][nc];
          if (!dest) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc } });
          } else if (dest.color !== color) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: dest.type });
          }
        }
      }
    }

    // Rokirovka (faqat agar shoh shox ostida bo'lmasa)
    const opponent = color === 'w' ? 'b' : 'w';
    if (!this.isSquareAttacked(r, c, opponent)) {
      // Qisqa rokirovka (O-O)
      if (this.castling[color].k) {
        if (!this.board[r][5] && !this.board[r][6]) {
          if (!this.isSquareAttacked(r, 5, opponent) && !this.isSquareAttacked(r, 6, opponent)) {
            moves.push({ from: { r, c }, to: { r, c: 6 }, isCastle: 'k' });
          }
        }
      }
      // Uzun rokirovka (O-O-O)
      if (this.castling[color].q) {
        if (!this.board[r][1] && !this.board[r][2] && !this.board[r][3]) {
          if (!this.isSquareAttacked(r, 2, opponent) && !this.isSquareAttacked(r, 3, opponent)) {
            moves.push({ from: { r, c }, to: { r, c: 2 }, isCastle: 'q' });
          }
        }
      }
    }
  }

  // To'liq qonuniy (legal) harakatlar: o'z shohi zarbada qolmasligini tekshiradi
  getLegalMoves(color = this.turn) {
    const pseudo = this.generatePseudoMoves(color);
    const legal = [];

    for (let move of pseudo) {
      const undoData = this.applyMove(move);
      if (!this.isCheck(color)) {
        legal.push(move);
      }
      this.revertMove(undoData);
    }
    return legal;
  }

  // Bitta katakdagi figura uchun qonuniy yurishlar
  getPieceMoves(r, c) {
    const piece = this.board[r][c];
    if (!piece || piece.color !== this.turn) return [];
    return this.getLegalMoves(this.turn).filter(m => m.from.r === r && m.from.c === c);
  }

  // Harakatni doskaga qo'llash (simulyatsiya va undo uchun to'liq state saqlanadi)
  applyMove(move) {
    const piece = this.board[move.from.r][move.from.c];
    const target = this.board[move.to.r][move.to.c];

    const undoData = {
      move,
      piece: { ...piece },
      captured: target ? { ...target } : null,
      castling: {
        w: { ...this.castling.w },
        b: { ...this.castling.b }
      },
      enPassant: this.enPassant ? { ...this.enPassant } : null,
      halfMoves: this.halfMoves,
      fullMoves: this.fullMoves,
      turn: this.turn
    };

    // Doskadan ko'chirish
    this.board[move.to.r][move.to.c] = piece;
    this.board[move.from.r][move.from.c] = null;

    // En Passant orqali urish
    if (move.isEnPassant) {
      const capturedPawnRow = move.from.r;
      undoData.enPassantCaptured = { ...this.board[capturedPawnRow][move.to.c] };
      undoData.enPassantCapturedPos = { r: capturedPawnRow, c: move.to.c };
      this.board[capturedPawnRow][move.to.c] = null;
    }

    // Promoution
    if (move.promotion) {
      this.board[move.to.r][move.to.c] = { type: move.promotion, color: piece.color };
    }

    // Rokirovka - Ruxni ham ko'chirish
    if (move.isCastle) {
      const row = move.from.r;
      if (move.isCastle === 'k') {
        this.board[row][5] = this.board[row][7];
        this.board[row][7] = null;
      } else {
        this.board[row][3] = this.board[row][0];
        this.board[row][0] = null;
      }
    }

    // En Passant nishonini yangilash
    if (move.isDoublePawn) {
      const midRow = (move.from.r + move.to.r) / 2;
      this.enPassant = { r: midRow, c: move.from.c };
    } else {
      this.enPassant = null;
    }

    // Rokirovka huquqlarini yo'qotish
    if (piece.type === 'k') {
      this.castling[piece.color].k = false;
      this.castling[piece.color].q = false;
    }
    if (piece.type === 'r') {
      if (move.from.r === 7 && move.from.c === 7) this.castling.w.k = false;
      if (move.from.r === 7 && move.from.c === 0) this.castling.w.q = false;
      if (move.from.r === 0 && move.from.c === 7) this.castling.b.k = false;
      if (move.from.r === 0 && move.from.c === 0) this.castling.b.q = false;
    }
    // Rux urilganda ham rokirovka huquqi yo'qoladi
    if (target && target.type === 'r') {
      if (move.to.r === 7 && move.to.c === 7) this.castling.w.k = false;
      if (move.to.r === 7 && move.to.c === 0) this.castling.w.q = false;
      if (move.to.r === 0 && move.to.c === 7) this.castling.b.k = false;
      if (move.to.r === 0 && move.to.c === 0) this.castling.b.q = false;
    }

    // Hisoblagichlar
    if (piece.type === 'p' || target) {
      this.halfMoves = 0;
    } else {
      this.halfMoves++;
    }

    if (this.turn === 'b') {
      this.fullMoves++;
    }

    this.turn = this.turn === 'w' ? 'b' : 'w';

    return undoData;
  }

  // Harakatni qaytarish (undo)
  revertMove(undoData) {
    const { move, piece, captured, castling, enPassant, halfMoves, fullMoves, turn } = undoData;

    this.board[move.from.r][move.from.c] = piece;
    this.board[move.to.r][move.to.c] = captured;

    if (move.isEnPassant && undoData.enPassantCapturedPos) {
      this.board[undoData.enPassantCapturedPos.r][undoData.enPassantCapturedPos.c] = undoData.enPassantCaptured;
      this.board[move.to.r][move.to.c] = null;
    }

    if (move.isCastle) {
      const row = move.from.r;
      if (move.isCastle === 'k') {
        this.board[row][7] = this.board[row][5];
        this.board[row][5] = null;
      } else {
        this.board[row][0] = this.board[row][3];
        this.board[row][3] = null;
      }
    }

    this.castling = castling;
    this.enPassant = enPassant;
    this.halfMoves = halfMoves;
    this.fullMoves = fullMoves;
    this.turn = turn;
  }

  // Haqiqiy o'yinchi harakatini amalga oshirish
  makeMove(move) {
    const undoData = this.applyMove(move);
    this.history.push(undoData);

    // Urilgan figuralarni saqlash
    if (undoData.captured) {
      const victim = undoData.captured;
      this.capturedPieces[victim.color].push(victim.type);
    } else if (undoData.enPassantCaptured) {
      this.capturedPieces[undoData.enPassantCaptured.color].push('p');
    }

    return undoData;
  }

  // Undo (oxirgi harakatni bekor qilish)
  undo() {
    if (this.history.length === 0) return null;
    const last = this.history.pop();
    this.revertMove(last);

    // Urilgan figuralardan ham o'chirish
    if (last.captured) {
      const arr = this.capturedPieces[last.captured.color];
      const idx = arr.lastIndexOf(last.captured.type);
      if (idx !== -1) arr.splice(idx, 1);
    } else if (last.enPassantCaptured) {
      const arr = this.capturedPieces[last.enPassantCaptured.color];
      const idx = arr.lastIndexOf('p');
      if (idx !== -1) arr.splice(idx, 1);
    }

    return last;
  }

  // O'yin holati
  getGameState() {
    const legalMoves = this.getLegalMoves(this.turn);
    const inCheck = this.isCheck(this.turn);

    if (legalMoves.length === 0) {
      if (inCheck) {
        return {
          status: 'checkmate',
          winner: this.turn === 'w' ? 'b' : 'w',
          message: this.turn === 'w' ? 'Qoralar g\'alaba qozondi (Mot)!' : 'Oqlar g\'alaba qozondi (Mot)!'
        };
      } else {
        return {
          status: 'stalemate',
          winner: null,
          message: 'Durang (Pat) - qonuniy yurishlar qolmadi!'
        };
      }
    }

    if (this.halfMoves >= 100) {
      return {
        status: 'draw',
        winner: null,
        message: 'Durang - 50 yurish qoidasi!'
      };
    }

    if (inCheck) {
      return { status: 'check', inCheckColor: this.turn, message: 'Shox!' };
    }

    return { status: 'playing' };
  }

  // Harakatni algebraik / standart matnga o'tkazish (e.g. e4, Nf3, O-O)
  moveToNotation(move) {
    if (move.isCastle === 'k') return 'O-O';
    if (move.isCastle === 'q') return 'O-O-O';

    const cols = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const rows = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const piece = this.board[move.to.r][move.to.c];
    const pieceChar = (piece && piece.type !== 'p') ? piece.type.toUpperCase() : '';

    const fromCol = cols[move.from.c];
    const toSquare = cols[move.to.c] + rows[move.to.r];
    const isCapture = !!move.capture || move.isEnPassant;

    let res = '';
    if (pieceChar) {
      res = pieceChar + (isCapture ? 'x' : '') + toSquare;
    } else {
      res = (isCapture ? fromCol + 'x' : '') + toSquare;
    }

    if (move.promotion) {
      res += '=' + move.promotion.toUpperCase();
    }

    return res;
  }

  /* ----------------------------------------------------
   * AI & Minimax Algoritmi
   * ---------------------------------------------------- */

  // Pozitsiyani raqamda baholash (Oqlar uchun musbat, Qoralar uchun manfiy)
  evaluateBoard() {
    let score = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p) continue;

        const val = PIECE_VALUES[p.type];
        // Piece-square table qiymati
        const pstRow = p.color === 'w' ? r : 7 - r;
        const pstVal = PST[p.type] ? PST[p.type][pstRow][c] : 0;

        const totalVal = val + pstVal;
        if (p.color === 'w') {
          score += totalVal;
        } else {
          score -= totalVal;
        }
      }
    }

    return score;
  }

  // Minimax algoritmi Alpha-Beta qirqish bilan
  minimax(depth, alpha, beta, isMaximizing) {
    if (depth === 0) {
      return { score: this.evaluateBoard() };
    }

    const color = isMaximizing ? 'w' : 'b';
    const moves = this.getLegalMoves(color);

    if (moves.length === 0) {
      if (this.isCheck(color)) {
        // Mot holati
        return { score: isMaximizing ? -99999 + (4 - depth) : 99999 - (4 - depth) };
      }
      return { score: 0 }; // Pat (durang)
    }

    // Harakatlarni tartiblash (urishlarni oldinga surish - alpha-beta tezlashadi)
    moves.sort((a, b) => {
      const scoreA = (a.capture ? PIECE_VALUES[a.capture] || 50 : 0) + (a.promotion ? 800 : 0);
      const scoreB = (b.capture ? PIECE_VALUES[b.capture] || 50 : 0) + (b.promotion ? 800 : 0);
      return scoreB - scoreA;
    });

    let bestMove = null;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let move of moves) {
        const undoData = this.applyMove(move);
        const evaluation = this.minimax(depth - 1, alpha, beta, false).score;
        this.revertMove(undoData);

        if (evaluation > maxEval) {
          maxEval = evaluation;
          bestMove = move;
        }
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break; // Beta cut-off
      }
      return { score: maxEval, move: bestMove };
    } else {
      let minEval = Infinity;
      for (let move of moves) {
        const undoData = this.applyMove(move);
        const evaluation = this.minimax(depth - 1, alpha, beta, true).score;
        this.revertMove(undoData);

        if (evaluation < minEval) {
          minEval = evaluation;
          bestMove = move;
        }
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break; // Alpha cut-off
      }
      return { score: minEval, move: bestMove };
    }
  }

  // AI eng yaxshi yurishni tanlash (Oson, O'rtacha, Qiyin)
  getBestMove(difficulty = 'medium') {
    const legalMoves = this.getLegalMoves(this.turn);
    if (legalMoves.length === 0) return null;

    // 1. Oson (Easy): 60% tasodifiy, 40% o'rtacha
    if (difficulty === 'easy') {
      if (Math.random() < 0.6) {
        // Tasodifiy yoki oson urish
        const captures = legalMoves.filter(m => m.capture);
        if (captures.length > 0 && Math.random() < 0.7) {
          return captures[Math.floor(Math.random() * captures.length)];
        }
        return legalMoves[Math.floor(Math.random() * legalMoves.length)];
      }
    }

    // 2. O'rtacha (Medium): chuqurlik 2
    // 3. Qiyin (Hard): chuqurlik 3
    const depth = difficulty === 'hard' ? 3 : 2;
    const isMaximizing = this.turn === 'w';
    const result = this.minimax(depth, -Infinity, Infinity, isMaximizing);

    return result.move || legalMoves[Math.floor(Math.random() * legalMoves.length)];
  }
}
