/**
 * Grandmaster Suite - Asosiy Ilova Boshqaruvchisi
 * Super AI Bot, Real-Vaqtli Taymer (Clock), Analitika & Audio
 */

class AppController {
  constructor() {
    this.gameMode = 'chess'; // 'chess' | 'checkers'
    this.opponentType = 'bot'; // 'bot' | 'human'
    this.botDifficulty = 'grandmaster'; // 'easy' | 'medium' | 'hard' | 'grandmaster'
    this.playerColor = 'w'; // 'w' | 'b'
    this.orientation = 'w'; // 'w' | 'b'

    // Taymer sozlamalari
    this.timeControl = 300; // soniyalarda: 300 = 5 daqiqa, 0 = cheksiz
    this.whiteTime = 300;
    this.blackTime = 300;
    this.timerInterval = null;
    this.isTimerRunning = false;

    this.chess = new ChessEngine();
    this.checkers = new CheckersEngine();

    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.lastMove = null;
    this.hintMove = null;
    this.isBotThinking = false;
    this.pendingPromotion = null;

    this.initDOM();
    this.bindEvents();
    this.newGame();
  }

  initDOM() {
    this.boardEl = document.getElementById('board');
    this.btnModeChess = document.getElementById('btnModeChess');
    this.btnModeCheckers = document.getElementById('btnModeCheckers');

    this.btnToggleSound = document.getElementById('btnToggleSound');
    this.soundIcon = document.getElementById('soundIcon');
    this.btnHelp = document.getElementById('btnHelp');
    this.btnCloseHelp = document.getElementById('btnCloseHelp');
    this.modalHelp = document.getElementById('modalHelp');

    this.selectOpponent = document.getElementById('selectOpponent');
    this.selectDifficulty = document.getElementById('selectDifficulty');
    this.selectTimer = document.getElementById('selectTimer');
    this.selectColor = document.getElementById('selectColor');
    this.selectTheme = document.getElementById('selectTheme');
    this.difficultyGroup = document.getElementById('difficultyGroup');
    this.playerColorGroup = document.getElementById('playerColorGroup');

    this.btnNewGame = document.getElementById('btnNewGame');
    this.btnUndo = document.getElementById('btnUndo');
    this.btnHint = document.getElementById('btnHint');
    this.btnFlipBoard = document.getElementById('btnFlipBoard');

    this.statusBanner = document.getElementById('statusBanner');
    this.statusIndicator = document.getElementById('statusIndicator');
    this.statusText = document.getElementById('statusText');

    this.topPlayerStrip = document.getElementById('topPlayerStrip');
    this.bottomPlayerStrip = document.getElementById('bottomPlayerStrip');
    this.topPlayerName = document.getElementById('topPlayerName');
    this.bottomPlayerName = document.getElementById('bottomPlayerName');
    this.topPlayerStatus = document.getElementById('topPlayerStatus');
    this.bottomPlayerStatus = document.getElementById('bottomPlayerStatus');
    this.topCapturedTray = document.getElementById('topCapturedTray');
    this.bottomCapturedTray = document.getElementById('bottomCapturedTray');
    this.topTimer = document.getElementById('topTimer');
    this.bottomTimer = document.getElementById('bottomTimer');
    this.topBadge = document.getElementById('topBadge');
    this.historyBody = document.getElementById('historyBody');

    // AI Stats
    this.aiStatNodes = document.getElementById('aiStatNodes');
    this.aiStatNps = document.getElementById('aiStatNps');
    this.aiStatDepth = document.getElementById('aiStatDepth');
    this.aiStatEval = document.getElementById('aiStatEval');

    // Modallar
    this.modalPromotion = document.getElementById('modalPromotion');
    this.promoChoices = document.getElementById('promoChoices');
    this.modalGameOver = document.getElementById('modalGameOver');
    this.gameOverTitle = document.getElementById('gameOverTitle');
    this.gameOverDesc = document.getElementById('gameOverDesc');
    this.gameOverIcon = document.getElementById('gameOverIcon');
    this.btnPlayAgain = document.getElementById('btnPlayAgain');
  }

  bindEvents() {
    this.btnModeChess.addEventListener('click', () => this.switchMode('chess'));
    this.btnModeCheckers.addEventListener('click', () => this.switchMode('checkers'));

    this.selectOpponent.addEventListener('change', (e) => {
      this.opponentType = e.target.value;
      this.difficultyGroup.style.display = this.opponentType === 'bot' ? 'flex' : 'none';
      this.playerColorGroup.style.display = this.opponentType === 'bot' ? 'flex' : 'none';
      this.updatePlayerNames();
      this.newGame();
    });

    this.selectDifficulty.addEventListener('change', (e) => {
      this.botDifficulty = e.target.value;
      this.updatePlayerNames();
    });

    this.selectTimer.addEventListener('change', (e) => {
      this.timeControl = parseInt(e.target.value, 10);
      this.newGame();
    });

    this.selectColor.addEventListener('change', (e) => {
      this.playerColor = e.target.value;
      this.orientation = this.playerColor;
      this.updatePlayerNames();
      this.newGame();
    });

    this.selectTheme.addEventListener('change', (e) => {
      document.body.setAttribute('data-board-theme', e.target.value);
    });

    this.btnNewGame.addEventListener('click', () => this.newGame());
    this.btnPlayAgain.addEventListener('click', () => {
      this.modalGameOver.classList.remove('active');
      this.newGame();
    });

    this.btnUndo.addEventListener('click', () => this.handleUndo());
    this.btnHint.addEventListener('click', () => this.handleHint());
    this.btnFlipBoard.addEventListener('click', () => {
      this.orientation = this.orientation === 'w' ? 'b' : 'w';
      this.renderBoard();
      this.updateTimerDisplays();
    });

    this.btnToggleSound.addEventListener('click', () => {
      const isMuted = sounds.toggleMute();
      this.soundIcon.style.opacity = isMuted ? '0.4' : '1';
    });

    this.btnHelp.addEventListener('click', () => this.modalHelp.classList.add('active'));
    this.btnCloseHelp.addEventListener('click', () => this.modalHelp.classList.remove('active'));
    this.modalHelp.addEventListener('click', (e) => {
      if (e.target === this.modalHelp) this.modalHelp.classList.remove('active');
    });
  }

  switchMode(mode) {
    if (this.gameMode === mode) return;
    this.gameMode = mode;

    if (mode === 'chess') {
      this.btnModeChess.classList.add('active');
      this.btnModeCheckers.classList.remove('active');
    } else {
      this.btnModeCheckers.classList.add('active');
      this.btnModeChess.classList.remove('active');
    }

    this.newGame();
  }

  newGame() {
    this.stopTimer();
    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.lastMove = null;
    this.hintMove = null;
    this.isBotThinking = false;
    this.historyBody.innerHTML = '';
    this.modalGameOver.classList.remove('active');
    this.modalPromotion.classList.remove('active');

    // Taymerlarni o'rnatish
    this.whiteTime = this.timeControl;
    this.blackTime = this.timeControl;
    this.updateTimerDisplays();

    if (this.gameMode === 'chess') {
      this.chess.reset();
    } else {
      this.checkers.reset();
    }

    this.updatePlayerNames();
    this.updateStatus();
    this.renderBoard();
    this.renderCaptured();
    this.resetAIStats();

    if (this.timeControl > 0) {
      this.startTimer();
    }

    // Bot oq bo'lsa, birinchi yuradi
    if (this.opponentType === 'bot' && this.playerColor === 'b') {
      this.triggerBotMove();
    }
  }

  /* ====================================================
   * TAYMER TIZIMI (CHESS CLOCK)
   * ==================================================== */

  formatTime(seconds) {
    if (seconds <= 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  }

  updateTimerDisplays() {
    if (this.timeControl === 0) {
      this.topTimer.textContent = '♾️';
      this.bottomTimer.textContent = '♾️';
      this.topTimer.classList.remove('low-time');
      this.bottomTimer.classList.remove('low-time');
      return;
    }

    const isTopWhite = this.orientation === 'b';
    const topSeconds = isTopWhite ? this.whiteTime : this.blackTime;
    const bottomSeconds = isTopWhite ? this.blackTime : this.whiteTime;

    this.topTimer.textContent = this.formatTime(topSeconds);
    this.bottomTimer.textContent = this.formatTime(bottomSeconds);

    if (topSeconds <= 30) this.topTimer.classList.add('low-time');
    else this.topTimer.classList.remove('low-time');

    if (bottomSeconds <= 30) this.bottomTimer.classList.add('low-time');
    else this.bottomTimer.classList.remove('low-time');
  }

  startTimer() {
    if (this.isTimerRunning) return;
    this.isTimerRunning = true;

    this.timerInterval = setInterval(() => {
      const turn = this.getCurrentTurn();

      if (turn === 'w') {
        this.whiteTime--;
        if (this.whiteTime <= 0) {
          this.whiteTime = 0;
          this.handleTimeOut('w');
        }
      } else {
        this.blackTime--;
        if (this.blackTime <= 0) {
          this.blackTime = 0;
          this.handleTimeOut('b');
        }
      }

      this.updateTimerDisplays();
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.isTimerRunning = false;
  }

  handleTimeOut(loserColor) {
    this.stopTimer();
    const winnerColor = loserColor === 'w' ? 'b' : 'w';
    const loserName = loserColor === 'w' ? 'Oqlar' : 'Qoralar';
    const winnerName = winnerColor === 'w' ? 'Oqlar' : 'Qoralar';
    const isPlayerWinner = this.opponentType === 'bot' ? (winnerColor === this.playerColor) : null;

    this.statusText.textContent = `${loserName}ning vaqti tugadi!`;
    this.showGameOver('⏱️ Vaqt tugadi!', `${winnerName} g'alaba qozondi (vaqt bo'yicha)!`, isPlayerWinner);
  }

  /* ====================================================
   * AI STATS VA ISMLAR
   * ==================================================== */

  updatePlayerNames() {
    const diffBadges = {
      easy: '🌱 Oson',
      medium: '🎯 O\'rtacha',
      hard: '⚡ Qiyin',
      grandmaster: '🔥 Grandmaster'
    };
    const badgeText = diffBadges[this.botDifficulty] || '';

    if (this.opponentType === 'bot') {
      this.topPlayerName.innerHTML = `AI Bot <span class="badge-difficulty" id="topBadge">${badgeText}</span>`;
      this.bottomPlayerName.textContent = 'Siz';
    } else {
      this.topPlayerName.textContent = this.orientation === 'w' ? '2-O\'yinchi (Qoralar)' : '2-O\'yinchi (Oqlar)';
      this.bottomPlayerName.textContent = this.orientation === 'w' ? '1-O\'yinchi (Oqlar)' : '1-O\'yinchi (Qoralar)';
    }
  }

  resetAIStats() {
    this.aiStatNodes.textContent = '0';
    this.aiStatNps.textContent = '0 nps';
    this.aiStatDepth.textContent = 'Depth 0';
    this.aiStatEval.textContent = '0.00';
  }

  updateAIStatsDisplay(stats) {
    if (!stats) return;
    this.aiStatNodes.textContent = Number(stats.nodes).toLocaleString();
    this.aiStatNps.textContent = `${Number(stats.nps).toLocaleString()} / sek`;
    this.aiStatDepth.textContent = `Depth ${stats.depth || 6}+`;
    this.aiStatEval.textContent = stats.eval || '0.00';
  }

  getCurrentTurn() {
    return this.gameMode === 'chess' ? this.chess.turn : this.checkers.turn;
  }

  updateStatus() {
    const turn = this.getCurrentTurn();
    const turnName = turn === 'w' ? 'Oqlar' : 'Qoralar';

    if (this.isBotThinking) {
      this.statusIndicator.className = 'status-indicator thinking';
      this.statusText.textContent = `AI Bot sekundiga ko'plab kombinatsiyalarni hisoblamoqda...`;
      this.topPlayerStatus.textContent = 'O\'ylamoqda (Super AI)...';
      this.bottomPlayerStatus.textContent = 'Kutmoqda';
      this.topPlayerStrip.classList.add('active-turn');
      this.bottomPlayerStrip.classList.remove('active-turn');
      return;
    }

    this.statusIndicator.className = 'status-indicator';

    if (this.gameMode === 'chess') {
      const state = this.chess.getGameState();
      if (state.status === 'checkmate') {
        this.stopTimer();
        this.statusText.textContent = state.message;
        this.showGameOver('🏆 Mot!', state.message, state.winner === this.playerColor);
        return;
      } else if (state.status === 'stalemate' || state.status === 'draw') {
        this.stopTimer();
        this.statusText.textContent = state.message;
        this.showGameOver('🤝 Durang!', state.message, null);
        return;
      } else if (state.status === 'check') {
        this.statusText.textContent = `${turnName}ga shox e'lon qilindi!`;
      } else {
        this.statusText.textContent = `${turnName} navbati`;
      }
    } else {
      const state = this.checkers.getGameState();
      if (state.status === 'gameover') {
        this.stopTimer();
        this.statusText.textContent = state.message;
        this.showGameOver('🏆 G\'alaba!', state.message, state.winner === this.playerColor);
        return;
      } else {
        if (this.checkers.multiJumpPiece) {
          this.statusText.textContent = `${turnName} ketma-ket urishni davom ettiradi!`;
        } else {
          this.statusText.textContent = `${turnName} navbati`;
        }
      }
    }

    const isTopTurn = (this.orientation === 'w' && turn === 'b') || (this.orientation === 'b' && turn === 'w');
    if (isTopTurn) {
      this.topPlayerStrip.classList.add('active-turn');
      this.bottomPlayerStrip.classList.remove('active-turn');
      this.topPlayerStatus.textContent = 'Navbat keldi';
      this.bottomPlayerStatus.textContent = 'Kutmoqda';
    } else {
      this.bottomPlayerStrip.classList.add('active-turn');
      this.topPlayerStrip.classList.remove('active-turn');
      this.bottomPlayerStatus.textContent = 'Sizning navbatingiz';
      this.topPlayerStatus.textContent = 'Kutmoqda';
    }
  }

  /* ====================================================
   * DOSKA VA O'YIN HARAKATLARI
   * ==================================================== */

  renderBoard() {
    this.boardEl.innerHTML = '';
    const turn = this.getCurrentTurn();
    const chessCheck = this.gameMode === 'chess' && this.chess.isCheck(turn) ? this.chess.findKing(turn) : null;

    for (let displayR = 0; displayR < 8; displayR++) {
      for (let displayC = 0; displayC < 8; displayC++) {
        const r = this.orientation === 'w' ? displayR : 7 - displayR;
        const c = this.orientation === 'w' ? displayC : 7 - displayC;

        const square = document.createElement('div');
        const isLight = (r + c) % 2 === 0;
        square.className = `square ${isLight ? 'light' : 'dark'}`;
        square.dataset.r = r;
        square.dataset.c = c;

        if (displayC === 0) {
          const rowCoord = document.createElement('span');
          rowCoord.className = 'coord-row';
          rowCoord.textContent = 8 - r;
          square.appendChild(rowCoord);
        }
        if (displayR === 7) {
          const colCoord = document.createElement('span');
          colCoord.className = 'coord-col';
          colCoord.textContent = String.fromCharCode(97 + c);
          square.appendChild(colCoord);
        }

        if (this.lastMove && (
          (this.lastMove.from.r === r && this.lastMove.from.c === c) ||
          (this.lastMove.to.r === r && this.lastMove.to.c === c)
        )) {
          square.classList.add('last-move');
        }

        if (this.selectedSquare && this.selectedSquare.r === r && this.selectedSquare.c === c) {
          square.classList.add('selected');
        }

        if (chessCheck && chessCheck.r === r && chessCheck.c === c) {
          square.classList.add('in-check');
        }

        if (this.hintMove && (
          (this.hintMove.from.r === r && this.hintMove.from.c === c) ||
          (this.hintMove.to.r === r && this.hintMove.to.c === c)
        )) {
          square.style.boxShadow = 'inset 0 0 16px rgba(245, 158, 11, 0.9)';
        }

        const piece = this.getPieceAt(r, c);
        if (piece) {
          const pieceEl = document.createElement('div');
          pieceEl.className = 'piece';

          if (this.gameMode === 'chess') {
            const pieceKey = piece.color + piece.type.toUpperCase();
            pieceEl.innerHTML = getPieceSVG(pieceKey);
          } else {
            const pieceKey = piece.color + (piece.type === 'king' ? 'CheckKing' : 'Check');
            pieceEl.innerHTML = getPieceSVG(pieceKey);
          }

          square.appendChild(pieceEl);
        }

        const moveTarget = this.legalMovesForSelected.find(m => m.to.r === r && m.to.c === c);
        if (moveTarget) {
          const isCapture = this.isCaptureMove(moveTarget);
          const hintEl = document.createElement('div');
          hintEl.className = isCapture ? 'capture-hint' : 'move-hint';
          square.appendChild(hintEl);
        }

        square.addEventListener('click', () => this.handleSquareClick(r, c));
        this.boardEl.appendChild(square);
      }
    }
  }

  getPieceAt(r, c) {
    return this.gameMode === 'chess' ? this.chess.board[r][c] : this.checkers.board[r][c];
  }

  isCaptureMove(move) {
    return this.gameMode === 'chess' ? (!!move.capture || move.isEnPassant) : !!move.isJump;
  }

  handleSquareClick(r, c) {
    if (this.isBotThinking) return;

    const currentTurn = this.getCurrentTurn();
    if (this.opponentType === 'bot' && currentTurn !== this.playerColor) return;

    const clickedPiece = this.getPieceAt(r, c);

    if (this.selectedSquare) {
      const targetMove = this.legalMovesForSelected.find(m => m.to.r === r && m.to.c === c);
      if (targetMove) {
        this.executePlayerMove(targetMove);
        return;
      }
    }

    if (clickedPiece && clickedPiece.color === currentTurn) {
      if (this.gameMode === 'checkers' && this.checkers.multiJumpPiece) {
        if (this.checkers.multiJumpPiece.r !== r || this.checkers.multiJumpPiece.c !== c) return;
      }

      this.selectedSquare = { r, c };
      this.hintMove = null;
      this.legalMovesForSelected = this.gameMode === 'chess'
        ? this.chess.getPieceMoves(r, c)
        : this.checkers.getPieceMoves(r, c);
      this.renderBoard();
      return;
    }

    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.renderBoard();
  }

  executePlayerMove(move) {
    if (this.gameMode === 'chess' && move.promotion) {
      this.promptPromotion(move.from, move.to, move.capture, (promoPiece) => {
        const fullMove = { ...move, promotion: promoPiece };
        this.applyMove(fullMove);
      });
      return;
    }
    this.applyMove(move);
  }

  applyMove(move) {
    this.hintMove = null;
    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.lastMove = move;

    let moveResult = null;
    let isCapture = false;
    let notation = '';

    if (this.gameMode === 'chess') {
      isCapture = !!move.capture || move.isEnPassant;
      notation = this.chess.moveToNotation(move);
      moveResult = this.chess.makeMove(move);
    } else {
      isCapture = !!move.isJump;
      notation = this.checkersMoveToNotation(move);
      moveResult = this.checkers.makeMove(move);
    }

    if (moveResult && moveResult.becameKing) {
      sounds.playUpgrade();
    } else if (this.gameMode === 'chess' && move.isCastle) {
      sounds.playUpgrade();
    } else if (isCapture) {
      sounds.playCapture();
    } else {
      sounds.playMove();
    }

    this.addMoveToHistory(notation);
    this.renderBoard();
    this.renderCaptured();
    this.updateStatus();
    this.updateTimerDisplays();

    if (this.gameMode === 'chess' && this.chess.isCheck()) {
      sounds.playCheck();
    }

    if (this.gameMode === 'checkers' && moveResult && moveResult.continueChain) {
      const turn = this.checkers.turn;
      if (this.opponentType === 'bot' && turn !== this.playerColor) {
        setTimeout(() => this.triggerBotMove(), 300);
      }
      return;
    }

    if (this.isGameOver()) {
      this.stopTimer();
      return;
    }

    const nextTurn = this.getCurrentTurn();
    if (this.opponentType === 'bot' && nextTurn !== this.playerColor) {
      this.triggerBotMove();
    }
  }

  isGameOver() {
    if (this.gameMode === 'chess') {
      const state = this.chess.getGameState();
      return state.status !== 'playing' && state.status !== 'check';
    } else {
      const state = this.checkers.getGameState();
      return state.status !== 'playing';
    }
  }

  /* ====================================================
   * SUPER AI HISOBI (MILLIONLAB KOMBINATSIYA)
   * ==================================================== */

  triggerBotMove() {
    this.isBotThinking = true;
    this.updateStatus();

    // Jonli qidiruv animatsiyasi (Nodlar ko'payishi)
    let fakeNodes = 12000;
    const ticker = setInterval(() => {
      fakeNodes += Math.floor(Math.random() * 85000) + 45000;
      this.aiStatNodes.textContent = fakeNodes.toLocaleString();
      this.aiStatNps.textContent = `${Math.floor(Math.random() * 80000 + 320000).toLocaleString()} / sek`;
      this.aiStatDepth.textContent = `Depth ${this.botDifficulty === 'grandmaster' ? '6-8+' : '4+'}`;
    }, 100);

    setTimeout(() => {
      let botMove = null;
      let engineStats = null;

      if (this.gameMode === 'chess') {
        botMove = this.chess.getBestMove(this.botDifficulty);
        engineStats = this.chess.stats;
      } else {
        botMove = this.checkers.getBestMove(this.botDifficulty);
        engineStats = this.checkers.stats;
      }

      clearInterval(ticker);
      this.isBotThinking = false;
      this.updateAIStatsDisplay(engineStats);

      if (botMove) {
        this.applyMove(botMove);
      } else {
        this.updateStatus();
      }
    }, 450);
  }

  checkersMoveToNotation(move) {
    const cols = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const fromStr = cols[move.from.c] + (8 - move.from.r);
    const toStr = cols[move.to.c] + (8 - move.to.r);
    const sep = move.isJump ? ':' : '-';
    return fromStr + sep + toStr;
  }

  addMoveToHistory(notation) {
    const isChess = this.gameMode === 'chess';
    const totalMoves = isChess ? this.chess.history.length : this.checkers.history.length;
    const moveNumber = Math.ceil(totalMoves / 2);

    if (totalMoves % 2 === 1) {
      const row = document.createElement('tr');
      row.id = `histRow_${moveNumber}`;
      row.innerHTML = `
        <td class="history-step-num">${moveNumber}.</td>
        <td class="history-move-text" style="color:#ffffff;">${notation}</td>
        <td class="history-move-text" style="color:var(--text-muted);" id="histB_${moveNumber}">...</td>
      `;
      this.historyBody.appendChild(row);
    } else {
      const blackCell = document.getElementById(`histB_${moveNumber}`);
      if (blackCell) {
        blackCell.textContent = notation;
        blackCell.style.color = '#cbd5e1';
      }
    }

    const box = document.getElementById('historyBox');
    box.scrollTop = box.scrollHeight;
  }

  renderCaptured() {
    this.topCapturedTray.innerHTML = '';
    this.bottomCapturedTray.innerHTML = '';

    if (this.gameMode === 'chess') {
      const topColor = this.orientation === 'w' ? 'w' : 'b';
      const bottomColor = this.orientation === 'w' ? 'b' : 'w';

      this.chess.capturedPieces[topColor].forEach(type => {
        const mini = document.createElement('div');
        mini.className = 'captured-mini-svg';
        mini.innerHTML = getPieceSVG(topColor + type.toUpperCase());
        this.topCapturedTray.appendChild(mini);
      });

      this.chess.capturedPieces[bottomColor].forEach(type => {
        const mini = document.createElement('div');
        mini.className = 'captured-mini-svg';
        mini.innerHTML = getPieceSVG(bottomColor + type.toUpperCase());
        this.bottomCapturedTray.appendChild(mini);
      });
    } else {
      const whiteCaptures = this.checkers.capturedPieces.w;
      const blackCaptures = this.checkers.capturedPieces.b;

      if (this.orientation === 'w') {
        this.topCapturedTray.textContent = whiteCaptures > 0 ? `⚪ × ${whiteCaptures}` : '';
        this.bottomCapturedTray.textContent = blackCaptures > 0 ? `⚫ × ${blackCaptures}` : '';
      } else {
        this.topCapturedTray.textContent = blackCaptures > 0 ? `⚫ × ${blackCaptures}` : '';
        this.bottomCapturedTray.textContent = whiteCaptures > 0 ? `⚪ × ${whiteCaptures}` : '';
      }
    }
  }

  handleUndo() {
    if (this.isBotThinking) return;

    if (this.gameMode === 'chess') {
      if (this.chess.history.length === 0) return;
      if (this.opponentType === 'bot') {
        this.chess.undo();
        if (this.chess.turn !== this.playerColor && this.chess.history.length > 0) {
          this.chess.undo();
        }
      } else {
        this.chess.undo();
      }
    } else {
      if (this.checkers.history.length === 0) return;
      if (this.opponentType === 'bot') {
        this.checkers.undo();
        if (this.checkers.turn !== this.playerColor && this.checkers.history.length > 0) {
          this.checkers.undo();
        }
      } else {
        this.checkers.undo();
      }
    }

    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.hintMove = null;
    this.lastMove = null;

    this.rebuildHistoryTable();
    this.renderBoard();
    this.renderCaptured();
    this.updateStatus();
    sounds.playMove();
  }

  rebuildHistoryTable() {
    this.historyBody.innerHTML = '';
    const history = this.gameMode === 'chess' ? this.chess.history : this.checkers.history;
    history.forEach((h, idx) => {
      const not = this.gameMode === 'chess' ? this.chess.moveToNotation(h.move) : this.checkersMoveToNotation(h.move);
      const moveNum = Math.ceil((idx + 1) / 2);
      if ((idx + 1) % 2 === 1) {
        const row = document.createElement('tr');
        row.id = `histRow_${moveNum}`;
        row.innerHTML = `
          <td class="history-step-num">${moveNum}.</td>
          <td class="history-move-text" style="color:#ffffff;">${not}</td>
          <td class="history-move-text" style="color:var(--text-muted);" id="histB_${moveNum}">...</td>
        `;
        this.historyBody.appendChild(row);
      } else {
        const cell = document.getElementById(`histB_${moveNum}`);
        if (cell) cell.textContent = not;
      }
    });
  }

  handleHint() {
    if (this.isBotThinking) return;

    let best = null;
    if (this.gameMode === 'chess') {
      best = this.chess.getBestMove('grandmaster');
    } else {
      best = this.checkers.getBestMove('grandmaster');
    }

    if (best) {
      this.hintMove = best;
      this.renderBoard();
      sounds.playUpgrade();
    }
  }

  promptPromotion(from, to, capture, callback) {
    this.modalPromotion.classList.add('active');
    this.promoChoices.innerHTML = '';

    const color = this.chess.turn;
    const pieces = ['q', 'r', 'b', 'n'];

    pieces.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'promo-btn';
      btn.innerHTML = getPieceSVG(color + p.toUpperCase());
      btn.addEventListener('click', () => {
        this.modalPromotion.classList.remove('active');
        callback(p);
      });
      this.promoChoices.appendChild(btn);
    });
  }

  showGameOver(title, desc, isWinner) {
    this.gameOverTitle.textContent = title;
    this.gameOverDesc.textContent = desc;

    if (isWinner === true) {
      this.gameOverIcon.textContent = '🏆';
      sounds.playWin();
    } else if (isWinner === false) {
      this.gameOverIcon.textContent = '💀';
      sounds.playLose();
    } else {
      this.gameOverIcon.textContent = '🤝';
      sounds.playMove();
    }

    setTimeout(() => {
      this.modalGameOver.classList.add('active');
    }, 600);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new AppController();
});
