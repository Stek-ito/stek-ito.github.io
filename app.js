(() => {
  'use strict';

  // ----- Pixel-art avatar (20x20, original sprite drawn from his photo) -----
  const SPRITE = [
    '....................',
    '.......kkkkkk.......',
    '.....kksshhsskk.....',
    '....kssssssssssk....',
    '...kssssssssssssk...',
    '...kssssssssssssk...',
    '...ksgggsggsgggsk...',
    '..dkgsesgssgsesgkd..',
    '..dksgggsddsgggskd..',
    '...ksssssddssssskr..',
    '...kbssssssssssbk...',
    '...kbbsbbbbbbsbbk...',
    '...kbbbBmmmmBbbbk...',
    '....kbbbbbbbbbbk....',
    '.....kkbbbbbbkk.....',
    '..kkttttkddkttttkk..',
    '..ktttttTrrTtttttk..',
    '..kttkLLLLLLLLkttk..',
    '..kttkLLLyyLLLkttk..',
    '..kkkkkkkkkkkkkkkk..',
  ];
  const COLORS = {
    k: '#0a0812', s: '#e8b48f', h: '#f6d0ad', d: '#c98d68', e: '#2a1a12',
    g: '#4a2618', b: '#5a3d2b', B: '#3f2a1d', m: '#9c4f3f', r: '#cfd3dc',
    t: '#f2efe8', T: '#cfc8d8', L: '#3d4252', y: '#a3e635',
  };

  function drawAvatar(container) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${SPRITE[0].length} ${SPRITE.length}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    SPRITE.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (!COLORS[ch]) return;
        const px = document.createElementNS(NS, 'rect');
        px.setAttribute('x', x);
        px.setAttribute('y', y);
        px.setAttribute('width', 1);
        px.setAttribute('height', 1);
        px.setAttribute('fill', COLORS[ch]);
        svg.appendChild(px);
      });
    });
    container.appendChild(svg);
  }

  // ----- Speech bubble -----
  // ----- Texts per language (the page sets <html lang="en|es">) -----
  const TEXTS = {
    en: {
      lines: [
        "SELECT * FROM coffee WHERE strength = 'max';",
        "HTTP 418: I'm a teapot. Try again after coffee.",
        'One codebase, many databases.',
        'Fail closed, never open. (OWASP A10:2025)',
        'Side quest accepted: learning Laravel.',
        'composer update... *holds breath*',
        "Recruit me and I'll join your party.",
      ],
      collapseAll: 'Collapse all', expandAll: 'Expand all',
      gameMode: 'Game mode', quickRead: 'Quick read',
    },
    es: {
      lines: [
        "SELECT * FROM cafe WHERE intensidad = 'max';",
        'HTTP 418: soy una tetera. Vuelve después del café.',
        'Un código, muchas bases de datos.',
        'Fallar cerrado, nunca abierto. (OWASP A10:2025)',
        'Misión secundaria aceptada: aprender Laravel.',
        'composer update... *contiene la respiración*',
        'Recrútame y me uno a tu grupo.',
      ],
      collapseAll: 'Contraer todo', expandAll: 'Expandir todo',
      gameMode: 'Modo juego', quickRead: 'Lectura rápida',
    },
  };
  const T = TEXTS[document.documentElement.lang] || TEXTS.en;
  const LINES = T.lines;
  let lineIndex = -1;
  let hideTimer;

  function talk(bubble) {
    lineIndex = (lineIndex + 1) % LINES.length;
    bubble.textContent = LINES[lineIndex]; // textContent: never parse as HTML
    bubble.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { bubble.hidden = true; }, 4000);
  }

  // ----- Collapsible sections and quests -----
  const allFolds = () => [...document.querySelectorAll('details')];

  function setAllFolds(open) {
    allFolds().forEach((d) => { d.open = open; });
  }

  // The button follows the main sections: if any is open it collapses everything,
  // otherwise it expands everything. So the first click always does something visible.
  const anySectionOpen = () => [...document.querySelectorAll('details.fold')].some((d) => d.open);

  function syncFoldButton(button) {
    button.textContent = anySectionOpen() ? T.collapseAll : T.expandAll;
  }

  // Open the section a nav link points to, so the jump never lands on a closed panel
  function openTarget(hash) {
    const target = hash && document.getElementById(hash.slice(1));
    const fold = target && target.querySelector('details.fold');
    if (fold) fold.open = true;
  }

  // ----- Quick-read mode -----
  const KEY = 'rci-mode';

  function setQuick(on, button) {
    document.body.classList.toggle('quick', on);
    if (on) setAllFolds(true); // quick read shows everything
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? T.gameMode : T.quickRead;
    try { localStorage.setItem(KEY, on ? 'quick' : 'game'); } catch (e) { /* storage blocked: ignore */ }
  }

  function initialMode() {
    const param = new URLSearchParams(location.search).get('mode');
    if (param === 'quick' || param === 'game') return param === 'quick';
    try { return localStorage.getItem(KEY) === 'quick'; } catch (e) { return false; }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const avatar = document.getElementById('avatar');
    const bubble = document.getElementById('bubble');
    const modeBtn = document.getElementById('mode');

    drawAvatar(avatar);
    avatar.addEventListener('click', () => talk(bubble));

    const foldBtn = document.getElementById('fold-all');
    foldBtn.addEventListener('click', () => {
      setAllFolds(!anySectionOpen());
      syncFoldButton(foldBtn);
    });
    // 'toggle' does not bubble: listen in the capture phase
    document.addEventListener('toggle', () => syncFoldButton(foldBtn), true);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', () => openTarget(a.getAttribute('href')));
    });
    openTarget(location.hash);
    document.querySelectorAll('a.lang').forEach((a) => {
      a.addEventListener('click', () => { a.hash = location.hash; });
    });
    window.addEventListener('beforeprint', () => setAllFolds(true));

    setQuick(initialMode(), modeBtn);
    syncFoldButton(foldBtn);
    modeBtn.addEventListener('click', () => setQuick(!document.body.classList.contains('quick'), modeBtn));
  });
})();
