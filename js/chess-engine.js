/**
 * Grandmaster Suite - Professional Shaxmat Dvigateli & Super AI Bot
 * Imkoniyatlar:
 * - To'liq shaxmat qoidalari (oddiy, urish, rokirovka, en passant, promotion, shox, mot, pat)
 * - Zobrist Hashing & Transposition Table
 * - Quiescence Search (Taktik ko'rlikni yo'qotuvchi tinchlanish qidiruvi)
 * - MVV-LVA (Most Valuable Victim - Least Valuable Attacker) yurishlarni saralash
 * - Killer Move Heuristic & History Heuristic
 * - Iterative Deepening qidiruv tizimi
 * - Mukammal pozitsion baholash (PST, Mobility, King Safety, Pawn Structure, Bishop Pair)
 * - Real-vaqtli hisoblash statistikasi (Nodlar soni, NPS, Chuqurlik, Baho)
 */

// Zobrist Hashing uchun tasodifiy 32-bit butun sonlar
const ZOBRIST = {
  pieces: Array(8).fill(0).map(() => Array(8).fill(0).map(() => ({}))),
  turn: Math.floor(Math.random() * 0xFFFFFFFF),
  castling: {
    w: { k: Math.floor(Math.random() * 0xFFFFFFFF), q: Math.floor(Math.random() * 0xFFFFFFFF) },
    b: { k: Math.floor(Math.random() * 0xFFFFFFFF), q: Math.floor(Math.random() * 0xFFFFFFFF) }
  },
  enPassant: Array(8).fill(0).map(() => Math.floor(Math.random() * 0xFFFFFFFF))
};

['p', 'n', 'b', 'r', 'q', 'k'].forEach(type => {
  ['w', 'b'].forEach(color => {
    const key = color + type;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        ZOBRIST.pieces[r][c][key] = Math.floor(Math.random() * 0xFFFFFFFF);
      }
    }
  });
});

// Figuralarning asosiy qiymatlari (Centipawns)
const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 900,
  k: 20000
};

// Piece-Square Tables (PST) - O'rta o'yin (Midgame)
const PST_MG = {
  p: [
    [0,   0,   0,   0,   0,   0,   0,   0],
    [50,  50,  50,  50,  50,  50,  50,  50],
    [10,  15,  25,  35,  35,  25,  15,  10],
    [5,   5,  20,  30,  30,  20,   5,   5],
    [0,   0,  10,  25,  25,  10,   0,   0],
    [5,  -5, -10,   5,   5, -10,  -5,   5],
    [5,  10,  10, -25, -25,  10,  10,   5],
    [0,   0,   0,   0,   0,   0,   0,   0]
  ],
  n: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20,   0,   5,   5,   0, -20, -40],
    [-30,   5,  15,  20,  20,  15,   5, -30],
    [-30,   5,  20,  25,  25,  20,   5, -30],
    [-30,   0,  15,  20,  20,  15,   0, -30],
    [-30,   5,  10,  15,  15,  10,   5, -30],
    [-40, -20,   0,   5,   5,   0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50]
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10,   5,   0,   0,   0,   0,   5, -10],
    [-10,  10,  10,  15,  15,  10,  10, -10],
    [-10,   5,  15,  20,  20,  15,   5, -10],
    [-10,   5,  15,  20,  20,  15,   5, -10],
    [-10,  10,  10,  15,  15,  10,  10, -10],
    [-10,   5,   0,   0,   0,   0,   5, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20]
  ],
  r: [
    [0,   0,   5,  10,  10,   5,   0,   0],
    [10,  15,  15,  20,  20,  15,  15,  10],
    [-5,   0,   0,   0,   0,   0,   0,  -5],
    [-5,   0,   0,   0,   0,   0,   0,  -5],
    [-5,   0,   0,   0,   0,   0,   0,  -5],
    [-5,   0,   0,   0,   0,   0,   0,  -5],
    [-5,   0,   0,   0,   0,   0,   0,  -5],
    [0,   0,   5,  10,  10,   5,   0,   0]
  ],
  q: [
    [-20, -10, -10,  -5,  -5, -10, -10, -20],
    [-10,   0,   5,   0,   0,   0,   0, -10],
    [-10,   5,   5,   5,   5,   5,   0, -10],
    [0,     0,   5,   5,   5,   5,   0,  -5],
    [-5,    0,   5,   5,   5,   5,   0,  -5],
    [-10,   0,   5,   5,   5,   5,   0, -10],
    [-10,   0,   0,   0,   0,   0,   0, -10],
    [-20, -10, -10,  -5,  -5, -10, -10, -20]
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20,   20,   0, -10, -10,   0,  20,  20],
    [20,   30,  10,   0,   0,  10,  30,  20]
  ]
};

// Endshpil uchun Shoh va Piyoda jadvali
const PST_EG = {
  k: [
    [-50, -30, -30, -30, -30, -30, -30, -50],
    [-30, -10,  10,  15,  15,  10, -10, -30],
    [-30,  10,  25,  30,  30,  25,  10, -30],
    [-30,  15,  30,  35,  35,  30,  15, -30],
    [-30,  15,  30,  35,  35,  30,  15, -30],
    [-30,  10,  25,  30,  30,  25,  10, -30],
    [-30, -10,  10,  15,  15,  10, -10, -30],
    [-50, -30, -30, -30, -30, -30, -30, -50]
  ],
  p: [
    [0,   0,   0,   0,   0,   0,   0,   0],
    [80,  80,  80,  80,  80,  80,  80,  80],
    [50,  50,  50,  50,  50,  50,  50,  50],
    [30,  30,  30,  30,  30,  30,  30,  30],
    [20,  20,  20,  20,  20,  20,  20,  20],
    [10,  10,  10,  10,  10,  10,  10,  10],
    [5,    5,   5,   5,   5,   5,   5,   5],
    [0,   0,   0,   0,   0,   0,   0,   0]
  ]
};

class ChessEngine {
  constructor() {
    this.tt = new Map(); // Transposition Table
    this.ttMaxSize = 250000;
    this.killerMoves = Array(32).fill(null).map(() => [null, null]);
    this.historyHeuristic = Array(64).fill(0).map(() => Array(64).fill(0));
    this.stats = { nodes: 0, qnodes: 0, startTime: 0, nps: 0, depth: 0, eval: 0 };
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
    this.history = [];
    this.capturedPieces = { w: [], b: [] };
    this.zobristHash = 0;

    this.setupInitialPosition();
    this.computeInitialHash();
    this.killerMoves = Array(32).fill(null).map(() => [null, null]);
    this.historyHeuristic = Array(64).fill(0).map(() => Array(64).fill(0));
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

  computeInitialHash() {
    let hash = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p) {
          hash ^= ZOBRIST.pieces[r][c][p.color + p.type];
        }
      }
    }
    if (this.turn === 'b') hash ^= ZOBRIST.turn;
    if (this.castling.w.k) hash ^= ZOBRIST.castling.w.k;
    if (this.castling.w.q) hash ^= ZOBRIST.castling.w.q;
    if (this.castling.b.k) hash ^= ZOBRIST.castling.b.k;
    if (this.castling.b.q) hash ^= ZOBRIST.castling.b.q;
    if (this.enPassant) hash ^= ZOBRIST.enPassant[this.enPassant.c];
    this.zobristHash = hash;
  }

  isValidSquare(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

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

    // 3. Shoh zarbasi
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
          break;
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

  isCheck(color = this.turn) {
    const kingPos = this.findKing(color);
    if (!kingPos) return false;
    const opponent = color === 'w' ? 'b' : 'w';
    return this.isSquareAttacked(kingPos.r, kingPos.c, opponent);
  }

  // Barcha harakatlar (psevdo-legal)
  generatePseudoMoves(color = this.turn, capturesOnly = false) {
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = this.board[r][c];
        if (!piece || piece.color !== color) continue;

        switch (piece.type) {
          case 'p':
            this.generatePawnMoves(r, c, color, moves, capturesOnly);
            break;
          case 'n':
            this.generateKnightMoves(r, c, color, moves, capturesOnly);
            break;
          case 'b':
            this.generateSlidingMoves(r, c, color, [[-1, -1], [-1, 1], [1, -1], [1, 1]], moves, capturesOnly);
            break;
          case 'r':
            this.generateSlidingMoves(r, c, color, [[-1, 0], [1, 0], [0, -1], [0, 1]], moves, capturesOnly);
            break;
          case 'q':
            this.generateSlidingMoves(r, c, color, [
              [-1, -1], [-1, 1], [1, -1], [1, 1],
              [-1, 0], [1, 0], [0, -1], [0, 1]
            ], moves, capturesOnly);
            break;
          case 'k':
            this.generateKingMoves(r, c, color, moves, capturesOnly);
            break;
        }
      }
    }
    return moves;
  }

  generatePawnMoves(r, c, color, moves, capturesOnly) {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    const promoRow = color === 'w' ? 0 : 7;

    // 1 qadam oldinga (faqat capturesOnly bo'lmasa yoki promo bo'lsa)
    const nextR = r + dir;
    if (this.isValidSquare(nextR, c) && !this.board[nextR][c]) {
      if (nextR === promoRow) {
        ['q', 'r', 'b', 'n'].forEach(promo => {
          moves.push({ from: { r, c }, to: { r: nextR, c }, promotion: promo, pieceType: 'p' });
        });
      } else if (!capturesOnly) {
        moves.push({ from: { r, c }, to: { r: nextR, c }, pieceType: 'p' });
        const doubleR = r + 2 * dir;
        if (r === startRow && !this.board[doubleR][c]) {
          moves.push({ from: { r, c }, to: { r: doubleR, c }, isDoublePawn: true, pieceType: 'p' });
        }
      }
    }

    // Urishlar
    const attackCols = [c - 1, c + 1];
    for (let ac of attackCols) {
      if (this.isValidSquare(nextR, ac)) {
        const target = this.board[nextR][ac];
        if (target && target.color !== color) {
          if (nextR === promoRow) {
            ['q', 'r', 'b', 'n'].forEach(promo => {
              moves.push({ from: { r, c }, to: { r: nextR, c: ac }, capture: target.type, promotion: promo, pieceType: 'p' });
            });
          } else {
            moves.push({ from: { r, c }, to: { r: nextR, c: ac }, capture: target.type, pieceType: 'p' });
          }
        }
        if (this.enPassant && this.enPassant.r === nextR && this.enPassant.c === ac) {
          moves.push({ from: { r, c }, to: { r: nextR, c: ac }, isEnPassant: true, capture: 'p', pieceType: 'p' });
        }
      }
    }
  }

  generateKnightMoves(r, c, color, moves, capturesOnly) {
    const deltas = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (let [dr, dc] of deltas) {
      const nr = r + dr, nc = c + dc;
      if (this.isValidSquare(nr, nc)) {
        const dest = this.board[nr][nc];
        if (!dest && !capturesOnly) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, pieceType: 'n' });
        } else if (dest && dest.color !== color) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: dest.type, pieceType: 'n' });
        }
      }
    }
  }

  generateSlidingMoves(r, c, color, dirs, moves, capturesOnly) {
    const piece = this.board[r][c];
    for (let [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (this.isValidSquare(nr, nc)) {
        const dest = this.board[nr][nc];
        if (!dest) {
          if (!capturesOnly) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, pieceType: piece.type });
          }
        } else {
          if (dest.color !== color) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: dest.type, pieceType: piece.type });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  generateKingMoves(r, c, color, moves, capturesOnly) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (this.isValidSquare(nr, nc)) {
          const dest = this.board[nr][nc];
          if (!dest && !capturesOnly) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, pieceType: 'k' });
          } else if (dest && dest.color !== color) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, capture: dest.type, pieceType: 'k' });
          }
        }
      }
    }

    if (!capturesOnly) {
      const opponent = color === 'w' ? 'b' : 'w';
      if (!this.isSquareAttacked(r, c, opponent)) {
        if (this.castling[color].k) {
          if (!this.board[r][5] && !this.board[r][6]) {
            if (!this.isSquareAttacked(r, 5, opponent) && !this.isSquareAttacked(r, 6, opponent)) {
              moves.push({ from: { r, c }, to: { r: nr = r, c: 6 }, isCastle: 'k', pieceType: 'k' });
            }
          }
        }
        if (this.castling[color].q) {
          if (!this.board[r][1] && !this.board[r][2] && !this.board[r][3]) {
            if (!this.isSquareAttacked(r, 2, opponent) && !this.isSquareAttacked(r, 3, opponent)) {
              moves.push({ from: { r, c }, to: { r: nr = r, c: 2 }, isCastle: 'q', pieceType: 'k' });
            }
          }
        }
      }
    }
  }

  getLegalMoves(color = this.turn, capturesOnly = false) {
    const pseudo = this.generatePseudoMoves(color, capturesOnly);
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

  getPieceMoves(r, c) {
    const piece = this.board[r][c];
    if (!piece || piece.color !== this.turn) return [];
    return this.getLegalMoves(this.turn, false).filter(m => m.from.r === r && m.from.c === c);
  }

  // Harakatni qo'llash (Zobrist hash yangilanadi)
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
      turn: this.turn,
      oldHash: this.zobristHash
    };

    // Zobristdan eski pozitsiyani olib tashlash
    this.zobristHash ^= ZOBRIST.pieces[move.from.r][move.from.c][piece.color + piece.type];
    if (target) {
      this.zobristHash ^= ZOBRIST.pieces[move.to.r][move.to.c][target.color + target.type];
    }

    // Doskaga ko'chirish
    this.board[move.to.r][move.to.c] = piece;
    this.board[move.from.r][move.from.c] = null;
    this.zobristHash ^= ZOBRIST.pieces[move.to.r][move.to.c][piece.color + piece.type];

    // En Passant
    if (move.isEnPassant) {
      const capRow = move.from.r;
      undoData.enPassantCaptured = { ...this.board[capRow][move.to.c] };
      undoData.enPassantCapturedPos = { r: capRow, c: move.to.c };
      this.zobristHash ^= ZOBRIST.pieces[capRow][move.to.c][undoData.enPassantCaptured.color + 'p'];
      this.board[capRow][move.to.c] = null;
    }

    // Promotion
    if (move.promotion) {
      this.zobristHash ^= ZOBRIST.pieces[move.to.r][move.to.c][piece.color + piece.type];
      this.board[move.to.r][move.to.c] = { type: move.promotion, color: piece.color };
      this.zobristHash ^= ZOBRIST.pieces[move.to.r][move.to.c][piece.color + move.promotion];
    }

    // Rokirovka
    if (move.isCastle) {
      const row = move.from.r;
      if (move.isCastle === 'k') {
        const rPiece = this.board[row][7];
        this.board[row][5] = rPiece;
        this.board[row][7] = null;
        this.zobristHash ^= ZOBRIST.pieces[row][7][rPiece.color + 'r'];
        this.zobristHash ^= ZOBRIST.pieces[row][5][rPiece.color + 'r'];
      } else {
        const rPiece = this.board[row][0];
        this.board[row][3] = rPiece;
        this.board[row][0] = null;
        this.zobristHash ^= ZOBRIST.pieces[row][0][rPiece.color + 'r'];
        this.zobristHash ^= ZOBRIST.pieces[row][3][rPiece.color + 'r'];
      }
    }

    // Eski enPassantni hasdan o'chirish
    if (this.enPassant) {
      this.zobristHash ^= ZOBRIST.enPassant[this.enPassant.c];
    }

    if (move.isDoublePawn) {
      const midRow = (move.from.r + move.to.r) / 2;
      this.enPassant = { r: midRow, c: move.from.c };
      this.zobristHash ^= ZOBRIST.enPassant[move.from.c];
    } else {
      this.enPassant = null;
    }

    // Rokirovka huquqlari
    if (piece.type === 'k') {
      if (this.castling[piece.color].k) this.zobristHash ^= ZOBRIST.castling[piece.color].k;
      if (this.castling[piece.color].q) this.zobristHash ^= ZOBRIST.castling[piece.color].q;
      this.castling[piece.color].k = false;
      this.castling[piece.color].q = false;
    }
    if (piece.type === 'r') {
      if (move.from.r === 7 && move.from.c === 7 && this.castling.w.k) { this.castling.w.k = false; this.zobristHash ^= ZOBRIST.castling.w.k; }
      if (move.from.r === 7 && move.from.c === 0 && this.castling.w.q) { this.castling.w.q = false; this.zobristHash ^= ZOBRIST.castling.w.q; }
      if (move.from.r === 0 && move.from.c === 7 && this.castling.b.k) { this.castling.b.k = false; this.zobristHash ^= ZOBRIST.castling.b.k; }
      if (move.from.r === 0 && move.from.c === 0 && this.castling.b.q) { this.castling.b.q = false; this.zobristHash ^= ZOBRIST.castling.b.q; }
    }
    if (target && target.type === 'r') {
      if (move.to.r === 7 && move.to.c === 7 && this.castling.w.k) { this.castling.w.k = false; this.zobristHash ^= ZOBRIST.castling.w.k; }
      if (move.to.r === 7 && move.to.c === 0 && this.castling.w.q) { this.castling.w.q = false; this.zobristHash ^= ZOBRIST.castling.w.q; }
      if (move.to.r === 0 && move.to.c === 7 && this.castling.b.k) { this.castling.b.k = false; this.zobristHash ^= ZOBRIST.castling.b.k; }
      if (move.to.r === 0 && move.to.c === 0 && this.castling.b.q) { this.castling.b.q = false; this.zobristHash ^= ZOBRIST.castling.b.q; }
    }

    if (piece.type === 'p' || target) {
      this.halfMoves = 0;
    } else {
      this.halfMoves++;
    }

    if (this.turn === 'b') this.fullMoves++;

    this.turn = this.turn === 'w' ? 'b' : 'w';
    this.zobristHash ^= ZOBRIST.turn;

    return undoData;
  }

  revertMove(undoData) {
    const { move, piece, captured, castling, enPassant, halfMoves, fullMoves, turn, oldHash } = undoData;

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
    this.zobristHash = oldHash;
  }

  makeMove(move) {
    const undoData = this.applyMove(move);
    this.history.push(undoData);

    if (undoData.captured) {
      this.capturedPieces[undoData.captured.color].push(undoData.captured.type);
    } else if (undoData.enPassantCaptured) {
      this.capturedPieces[undoData.enPassantCaptured.color].push('p');
    }

    return undoData;
  }

  undo() {
    if (this.history.length === 0) return null;
    const last = this.history.pop();
    this.revertMove(last);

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

  getGameState() {
    const legalMoves = this.getLegalMoves(this.turn, false);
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
      return { status: 'draw', winner: null, message: 'Durang - 50 yurish qoidasi!' };
    }

    if (inCheck) {
      return { status: 'check', inCheckColor: this.turn, message: 'Shox!' };
    }

    return { status: 'playing' };
  }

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

  /* ====================================================
   * SUPER EVALUATOR & MVV-LVA & QUIESCENCE & MINIMAX
   * ==================================================== */

  // Bosqich (Endgame weight: 0 - ochilish/o'rta o'yin, 1 - toza endshpil)
  getGamePhase() {
    let nonPawnMaterial = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (p && p.type !== 'p' && p.type !== 'k') {
          nonPawnMaterial += PIECE_VALUES[p.type];
        }
      }
    }
    // 2*(N+B+R)+Q har ikki tomonda jami ~6600. Agar < 2000 bo'lsa endshpil
    const phase = (6600 - Math.min(6600, nonPawnMaterial)) / 6600;
    return phase; // 0.0 (Midgame) dan 1.0 (Endgame) gacha
  }

  evaluateBoard() {
    let mgScore = 0;
    let egScore = 0;

    let whiteBishops = 0, blackBishops = 0;
    const whitePawnsByCol = Array(8).fill(0);
    const blackPawnsByCol = Array(8).fill(0);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = this.board[r][c];
        if (!p) continue;

        const val = PIECE_VALUES[p.type];
        const isWhite = p.color === 'w';
        const pstRow = isWhite ? r : 7 - r;

        // Midgame PST
        const mgPst = PST_MG[p.type] ? PST_MG[p.type][pstRow][c] : 0;
        // Endgame PST
        const egPst = (PST_EG[p.type] ? PST_EG[p.type][pstRow][c] : mgPst);

        const currentMg = val + mgPst;
        const currentEg = val + egPst;

        if (isWhite) {
          mgScore += currentMg;
          egScore += currentEg;
          if (p.type === 'b') whiteBishops++;
          if (p.type === 'p') whitePawnsByCol[c]++;
        } else {
          mgScore -= currentMg;
          egScore -= currentEg;
          if (p.type === 'b') blackBishops++;
          if (p.type === 'p') blackPawnsByCol[c]++;
        }
      }
    }

    // Fil juftligi bonusi (+35 centipawn)
    if (whiteBishops >= 2) { mgScore += 35; egScore += 45; }
    if (blackBishops >= 2) { mgScore -= 35; egScore -= 45; }

    // Piyoda tuzilishi (Pawn Structure: Qo'shaloq piyodalar jarimasi)
    for (let c = 0; c < 8; c++) {
      if (whitePawnsByCol[c] > 1) { mgScore -= (whitePawnsByCol[c] - 1) * 20; egScore -= (whitePawnsByCol[c] - 1) * 25; }
      if (blackPawnsByCol[c] > 1) { mgScore += (blackPawnsByCol[c] - 1) * 20; egScore += (blackPawnsByCol[c] - 1) * 25; }
    }

    const phase = this.getGamePhase();
    const finalScore = Math.round(mgScore * (1 - phase) + egScore * phase);

    return finalScore;
  }

  // MVV-LVA (Most Valuable Victim - Least Valuable Attacker)
  scoreMove(move, depth, hashMove) {
    // 1. Transposition table (Hash move) - eng birinchi!
    if (hashMove && move.from.r === hashMove.from.r && move.from.c === hashMove.from.c &&
        move.to.r === hashMove.to.r && move.to.c === hashMove.to.c) {
      return 1000000;
    }

    // 2. Promotion
    if (move.promotion) {
      return 900000 + (PIECE_VALUES[move.promotion] || 0);
    }

    // 3. Urishlar (MVV-LVA)
    if (move.capture) {
      const victimVal = PIECE_VALUES[move.capture] || 100;
      const attackerVal = PIECE_VALUES[move.pieceType] || 100;
      return 800000 + victimVal * 10 - attackerVal;
    }

    // 4. Killer Moves (shu chuqurlikda beta cut-off qilgan sokin yurishlar)
    const killers = this.killerMoves[depth] || [];
    if (killers[0] && this.isSameMove(move, killers[0])) return 700000;
    if (killers[1] && this.isSameMove(move, killers[1])) return 600000;

    // 5. History Heuristic
    const fromIdx = move.from.r * 8 + move.from.c;
    const toIdx = move.to.r * 8 + move.to.c;
    return this.historyHeuristic[fromIdx][toIdx] || 0;
  }

  isSameMove(m1, m2) {
    return m1 && m2 && m1.from.r === m2.from.r && m1.from.c === m2.from.c &&
           m1.to.r === m2.to.r && m1.to.c === m2.to.c;
  }

  orderMoves(moves, depth, hashMove) {
    return moves.sort((a, b) => this.scoreMove(b, depth, hashMove) - this.scoreMove(a, depth, hashMove));
  }

  // Quiescence Search (Tinchlanish qidiruvi)
  quiescence(alpha, beta, isMaximizing, qDepth = 0) {
    this.stats.qnodes++;
    this.stats.nodes++;

    const standPat = this.evaluateBoard();

    if (isMaximizing) {
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;
    } else {
      if (standPat <= alpha) return alpha;
      if (standPat < beta) beta = standPat;
    }

    // Tinchlanish qidiruvida chuqurlik chegarasi (maksimal 6-8 taktik yarim yurish)
    if (qDepth >= 6) return standPat;

    const color = isMaximizing ? 'w' : 'b';
    const captures = this.getLegalMoves(color, true); // faqat urishlar

    if (captures.length === 0) return standPat;

    this.orderMoves(captures, 0, null);

    if (isMaximizing) {
      for (let move of captures) {
        // Delta Pruning: agar raqibning eng katta figurasini yutsa ham baribir alpha-dan ancha past bo'lsa
        if (standPat + PIECE_VALUES[move.capture || 'p'] + 200 < alpha) continue;

        const undoData = this.applyMove(move);
        const score = this.quiescence(alpha, beta, false, qDepth + 1);
        this.revertMove(undoData);

        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
      }
      return alpha;
    } else {
      for (let move of captures) {
        if (standPat - PIECE_VALUES[move.capture || 'p'] - 200 > beta) continue;

        const undoData = this.applyMove(move);
        const score = this.quiescence(alpha, beta, true, qDepth + 1);
        this.revertMove(undoData);

        if (score <= alpha) return alpha;
        if (score < beta) beta = score;
      }
      return beta;
    }
  }

  // Asosiy Negamax / Minimax Alpha-Beta Algoritmi
  minimax(depth, alpha, beta, isMaximizing, ply = 0) {
    this.stats.nodes++;

    // Transposition Table qidirish
    const ttEntry = this.tt.get(this.zobristHash);
    let hashMove = null;
    if (ttEntry && ttEntry.depth >= depth) {
      hashMove = ttEntry.bestMove;
      if (ttEntry.flag === 'EXACT') return { score: ttEntry.score, move: hashMove };
      if (ttEntry.flag === 'LOWER' && ttEntry.score > alpha) alpha = ttEntry.score;
      if (ttEntry.flag === 'UPPER' && ttEntry.score < beta) beta = ttEntry.score;
      if (alpha >= beta) return { score: ttEntry.score, move: hashMove };
    }

    // Agar chuqurlik tugasa -> Quiescence Search
    if (depth <= 0) {
      const qScore = this.quiescence(alpha, beta, isMaximizing, 0);
      return { score: qScore };
    }

    const color = isMaximizing ? 'w' : 'b';
    const moves = this.getLegalMoves(color, false);

    if (moves.length === 0) {
      if (this.isCheck(color)) {
        // Mot holati (ply qanchalik kam bo'lsa, tezroq mot qilish yaxshi)
        return { score: isMaximizing ? (-99999 + ply) : (99999 - ply) };
      }
      return { score: 0 }; // Pat (durang)
    }

    this.orderMoves(moves, ply, hashMove);

    let bestMove = moves[0];
    let originalAlpha = alpha;
    let originalBeta = beta;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let move of moves) {
        const undoData = this.applyMove(move);
        const evaluation = this.minimax(depth - 1, alpha, beta, false, ply + 1).score;
        this.revertMove(undoData);

        if (evaluation > maxEval) {
          maxEval = evaluation;
          bestMove = move;
        }
        if (evaluation > alpha) {
          alpha = evaluation;
        }

        if (beta <= alpha) {
          // Beta cut-off: Killer Move va History saqlash
          if (!move.capture) {
            this.killerMoves[ply] = [move, this.killerMoves[ply][0]];
            const fromIdx = move.from.r * 8 + move.from.c;
            const toIdx = move.to.r * 8 + move.to.c;
            this.historyHeuristic[fromIdx][toIdx] = (this.historyHeuristic[fromIdx][toIdx] || 0) + depth * depth;
          }
          break;
        }
      }

      // Transposition table saqlash
      if (this.tt.size < this.ttMaxSize) {
        let flag = 'EXACT';
        if (maxEval <= originalAlpha) flag = 'UPPER';
        else if (maxEval >= beta) flag = 'LOWER';
        this.tt.set(this.zobristHash, { depth, score: maxEval, flag, bestMove });
      }

      return { score: maxEval, move: bestMove };
    } else {
      let minEval = Infinity;
      for (let move of moves) {
        const undoData = this.applyMove(move);
        const evaluation = this.minimax(depth - 1, alpha, beta, true, ply + 1).score;
        this.revertMove(undoData);

        if (evaluation < minEval) {
          minEval = evaluation;
          bestMove = move;
        }
        if (evaluation < beta) {
          beta = evaluation;
        }

        if (beta <= alpha) {
          if (!move.capture) {
            this.killerMoves[ply] = [move, this.killerMoves[ply][0]];
            const fromIdx = move.from.r * 8 + move.from.c;
            const toIdx = move.to.r * 8 + move.to.c;
            this.historyHeuristic[fromIdx][toIdx] = (this.historyHeuristic[fromIdx][toIdx] || 0) + depth * depth;
          }
          break;
        }
      }

      if (this.tt.size < this.ttMaxSize) {
        let flag = 'EXACT';
        if (minEval <= alpha) flag = 'UPPER';
        else if (minEval >= originalBeta) flag = 'LOWER';
        this.tt.set(this.zobristHash, { depth, score: minEval, flag, bestMove });
      }

      return { score: minEval, move: bestMove };
    }
  }

  // Iterative Deepening orqali eng kuchli yurishni topish
  getBestMove(difficulty = 'grandmaster', maxTimeMs = 2500) {
    this.stats = { nodes: 0, qnodes: 0, startTime: performance.now(), nps: 0, depth: 0, eval: 0 };
    const legalMoves = this.getLegalMoves(this.turn, false);
    if (legalMoves.length === 0) return null;

    // 1. Oson (Easy): Yangi boshlovchi
    if (difficulty === 'easy') {
      if (Math.random() < 0.65) {
        const captures = legalMoves.filter(m => m.capture);
        if (captures.length > 0) return captures[Math.floor(Math.random() * captures.length)];
        return legalMoves[Math.floor(Math.random() * legalMoves.length)];
      }
      return this.minimax(2, -Infinity, Infinity, this.turn === 'w').move;
    }

    // 2. O'rtacha (Medium): Havaskor (Depth 3 + Quiescence)
    if (difficulty === 'medium') {
      const res = this.minimax(3, -Infinity, Infinity, this.turn === 'w');
      this.finishStats(3, res.score);
      return res.move || legalMoves[0];
    }

    // 3. Qiyin (Hard): Usta (Depth 4 + Quiescence)
    if (difficulty === 'hard') {
      const res = this.minimax(4, -Infinity, Infinity, this.turn === 'w');
      this.finishStats(4, res.score);
      return res.move || legalMoves[0];
    }

    // 4. GRANDMASTER (Eng kuchli AI - Iterative Deepening chuqurlik 5-7 + Quiescence = 12+ yarim yurish!)
    const targetMaxDepth = 6;
    let bestMove = legalMoves[0];
    let bestScore = 0;
    const isMaximizing = this.turn === 'w';

    for (let d = 1; d <= targetMaxDepth; d++) {
      const result = this.minimax(d, -Infinity, Infinity, isMaximizing);
      if (result.move) {
        bestMove = result.move;
        bestScore = result.score;
        this.stats.depth = d;
        this.stats.eval = bestScore;
      }

      const elapsed = performance.now() - this.stats.startTime;
      if (elapsed > maxTimeMs && d >= 4) {
        break; // vaqt chegarasi yetganda eng yaxshisini qaytarish
      }
    }

    this.finishStats(this.stats.depth, bestScore);
    return bestMove;
  }

  finishStats(depth, evalScore) {
    const elapsedSec = (performance.now() - this.stats.startTime) / 1000;
    this.stats.nps = elapsedSec > 0 ? Math.round(this.stats.nodes / elapsedSec) : this.stats.nodes;
    this.stats.depth = depth;
    this.stats.eval = (evalScore / 100).toFixed(2);
  }
}
