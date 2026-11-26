/**
 * Grandmaster Suite - Yuqori sifatli toza SVG figuralari
 * Shaxmat (Shoh, Farzin, Fil, Ot, Rux, Piyoda) & Shashka (Oddiy va Dama)
 */

const PIECE_SVGS = {
  // Oq Shaxmat figuralari
  wK: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/>
      <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/>
      <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V20c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7z" fill="#fff"/>
      <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/>
      <circle cx="22.5" cy="20" r="2.5" fill="#e2c882" stroke="#443412"/>
    </g>
  </svg>`,

  wQ: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm17 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/>
      <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11-6-16-5.5 16-7-11 2 12z" stroke-linecap="butt"/>
      <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 2-1 .5-2.5 0 0 0-1.5-1.5-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/>
      <path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/>
      <path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none"/>
    </g>
  </svg>`,

  wR: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 39h27v-3H9v3zm3-3v-4.5h21V36H12zm2-4.5l1.5-14.5h14l1.5 14.5H14z" stroke-linecap="butt"/>
      <path d="M14 17h17v-3H14v3zm-2-3l-1-5h4l1 3h3l-1-3h4l1 3h3l-1-3h4l-1 5H12z"/>
      <path d="M14 29.5a18 18 1 0 0 17 0m-17-4.5a18 18 1 0 0 17 0m-17-4.5a18 18 1 0 0 17 0" fill="none" stroke-linecap="butt"/>
    </g>
  </svg>`,

  wB: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <g fill="#fff" stroke-linecap="butt">
        <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/>
        <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
        <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/>
      </g>
      <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/>
    </g>
  </svg>`,

  wN: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/>
      <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0-.64 1.46-1 2.5-1 1-1.5 2.5-1.5 2.5-1-1-1.5-2.5-1.5-2.5 0-.5.5-1 1-1.5.5-.5.5-1 0-1.5-.5-.5-.5-1-.5-1.5 0-.5.5-1 1-1.5.5-.5.5-1 0-1.5-.5-.5-.5-1-.5-1.5 0-.5.5-1 1-1.5.5-.5.5-1 0-1.5s.5-1 1-1c1 0 2.5 1.5 4 2.5 2.5 1.5 6 1 7.5-.5" fill="#fff"/>
      <path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5-4.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill="#000"/>
      <path d="M24.55 10.4s-.45 1.45-1.55 1.7c-1.05.25-2.2-.6-2.2-.6" stroke-linecap="butt"/>
      <circle cx="15.5" cy="18.5" r="1.5" fill="#000"/>
    </g>
  </svg>`,

  wP: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,

  // Qora Shaxmat figuralari
  bK: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/>
      <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#2b2825" stroke-linecap="butt" stroke-linejoin="miter"/>
      <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V20c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7z" fill="#2b2825"/>
      <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#f6c25a"/>
      <circle cx="22.5" cy="20" r="2.5" fill="#f6c25a" stroke="#fff"/>
    </g>
  </svg>`,

  bQ: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="#2b2825" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm17 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/>
      <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11-6-16-5.5 16-7-11 2 12z" stroke-linecap="butt"/>
      <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 2-1 .5-2.5 0 0 0-1.5-1.5-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/>
      <path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/>
      <path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#f6c25a"/>
    </g>
  </svg>`,

  bR: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="#2b2825" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 39h27v-3H9v3zm3-3v-4.5h21V36H12zm2-4.5l1.5-14.5h14l1.5 14.5H14z" stroke-linecap="butt"/>
      <path d="M14 17h17v-3H14v3zm-2-3l-1-5h4l1 3h3l-1-3h4l1 3h3l-1-3h4l-1 5H12z"/>
      <path d="M14 29.5a18 18 1 0 0 1 17 0m-17-4.5a18 18 1 0 0 1 17 0m-17-4.5a18 18 1 0 0 1 17 0" fill="none" stroke="#f6c25a" stroke-linecap="butt"/>
    </g>
  </svg>`,

  bB: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <g fill="#2b2825" stroke-linecap="butt">
        <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/>
        <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
        <path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/>
      </g>
      <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#f6c25a" stroke-linejoin="miter"/>
    </g>
  </svg>`,

  bN: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#2b2825"/>
      <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0-.64 1.46-1 2.5-1 1-1.5 2.5-1.5 2.5-1-1-1.5-2.5-1.5-2.5 0-.5.5-1 1-1.5.5-.5.5-1 0-1.5-.5-.5-.5-1-.5-1.5 0-.5.5-1 1-1.5.5-.5.5-1 0-1.5-.5-.5-.5-1-.5-1.5 0-.5.5-1 1-1.5.5-.5.5-1 0-1.5s.5-1 1-1c1 0 2.5 1.5 4 2.5 2.5 1.5 6 1 7.5-.5" fill="#2b2825"/>
      <circle cx="15.5" cy="18.5" r="1.5" fill="#f6c25a"/>
    </g>
  </svg>`,

  bP: `<svg viewBox="0 0 45 45" class="chess-svg" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#2b2825" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,

  // Shashka figuralari (White / Red vs Black / Dark)
  // Oq shashka (oddiy tosh)
  wCheck: `<svg viewBox="0 0 60 60" class="checker-svg checker-white" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="wCheckGrad" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#f0f1f5"/>
        <stop offset="85%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </radialGradient>
      <filter id="checkerShadow" x="-10%" y="-10%" width="125%" height="125%">
        <feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.35"/>
      </filter>
    </defs>
    <circle cx="30" cy="30" r="26" fill="url(#wCheckGrad)" filter="url(#checkerShadow)" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="30" cy="30" r="19" fill="none" stroke="#cbd5e1" stroke-width="2"/>
    <circle cx="30" cy="30" r="12" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
    <circle cx="30" cy="30" r="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
  </svg>`,

  // Oq Dama (King Checkers)
  wCheckKing: `<svg viewBox="0 0 60 60" class="checker-svg checker-white checker-king" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="wKingGrad" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#fdf4db"/>
        <stop offset="85%" stop-color="#fde047"/>
        <stop offset="100%" stop-color="#ca8a04"/>
      </radialGradient>
      <filter id="kingGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#ca8a04" flood-opacity="0.5"/>
      </filter>
    </defs>
    <circle cx="30" cy="30" r="26" fill="url(#wKingGrad)" filter="url(#kingGlow)" stroke="#ca8a04" stroke-width="2"/>
    <circle cx="30" cy="30" r="20" fill="none" stroke="#eab308" stroke-width="2"/>
    <!-- Oltin Toj (Crown) -->
    <path d="M19 37h22v-3l-3-12-6 7-2-10-2 10-6-7-3 12z" fill="#ca8a04" stroke="#713f12" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="19" cy="22" r="1.5" fill="#ca8a04"/>
    <circle cx="30" cy="19" r="1.8" fill="#ca8a04"/>
    <circle cx="41" cy="22" r="1.5" fill="#ca8a04"/>
  </svg>`,

  // Qora shashka (oddiy tosh)
  bCheck: `<svg viewBox="0 0 60 60" class="checker-svg checker-black" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bCheckGrad" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="40%" stop-color="#1e293b"/>
        <stop offset="85%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#020617"/>
      </radialGradient>
      <filter id="bCheckerShadow" x="-10%" y="-10%" width="125%" height="125%">
        <feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.5"/>
      </filter>
    </defs>
    <circle cx="30" cy="30" r="26" fill="url(#bCheckGrad)" filter="url(#bCheckerShadow)" stroke="#090d16" stroke-width="1.5"/>
    <circle cx="30" cy="30" r="19" fill="none" stroke="#334155" stroke-width="2"/>
    <circle cx="30" cy="30" r="12" fill="none" stroke="#1e293b" stroke-width="1.5"/>
    <circle cx="30" cy="30" r="5" fill="#334155" stroke="#475569" stroke-width="1"/>
  </svg>`,

  // Qora Dama (King Checkers)
  bCheckKing: `<svg viewBox="0 0 60 60" class="checker-svg checker-black checker-king" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bKingGrad" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#3b0764"/>
        <stop offset="40%" stop-color="#1e1b4b"/>
        <stop offset="85%" stop-color="#090514"/>
        <stop offset="100%" stop-color="#020617"/>
      </radialGradient>
      <filter id="bKingGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#fbbf24" flood-opacity="0.6"/>
      </filter>
    </defs>
    <circle cx="30" cy="30" r="26" fill="url(#bKingGrad)" filter="url(#bKingGlow)" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="30" cy="30" r="20" fill="none" stroke="#d97706" stroke-width="2"/>
    <!-- Oltin Toj (Crown) -->
    <path d="M19 37h22v-3l-3-12-6 7-2-10-2 10-6-7-3 12z" fill="#fbbf24" stroke="#f59e0b" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="19" cy="22" r="1.5" fill="#fde68a"/>
    <circle cx="30" cy="19" r="1.8" fill="#fde68a"/>
    <circle cx="41" cy="22" r="1.5" fill="#fde68a"/>
  </svg>`
};

// Yordamchi funksiya: berilgan figura nomi uchun SVG qaytarish
function getPieceSVG(pieceKey) {
  return PIECE_SVGS[pieceKey] || '';
}
