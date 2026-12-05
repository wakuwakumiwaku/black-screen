(() => {
  'use strict';

  const room = document.getElementById('room');
  const button = document.getElementById('blackButton');
  const cover = document.getElementById('blackout');
  const theme = document.querySelector('meta[name="theme-color"]');
  const paperColor = theme?.content ?? '';
  const fullscreen = () => document.fullscreenElement || document.webkitFullscreenElement;
  let active = null;
  let returningFocus = false;

  function focusAfterReturn() {
    // Outside controls cannot receive focus while the cover is in the top layer.
    if (returningFocus && !active && fullscreen() !== cover) {
      returningFocus = false;
      button.focus({ preventScroll: true });
    }
  }

  async function exitOwnFullscreen() {
    if (fullscreen() !== cover) return;
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else document.webkitExitFullscreen?.();
    } catch { /* The browser may have already left fullscreen. */ }
  }

  async function fillDisplay() {
    try {
      // Ask directly in the click handler, before user activation expires.
      if (!fullscreen()) {
        if (cover.requestFullscreen) await cover.requestFullscreen({ navigationUI: 'hide' });
        else cover.webkitRequestFullscreen?.();
      }
      if (active && fullscreen() === cover) active.wasFullscreen = true;
      else if (!active) exitOwnFullscreen();
    } catch { /* The tab is already black even if fullscreen is denied. */ }
  }

  async function release(lock) {
    try { await lock?.release(); } catch { /* The OS can revoke a lock itself. */ }
  }

  async function keepAwake(visit) {
    if (!navigator.wakeLock || document.hidden || visit.pending || (visit.lock && !visit.lock.released)) return;
    visit.pending = true;
    try {
      const lock = await navigator.wakeLock.request('screen');
      // A quick tap can end this visit before the request resolves.
      if (active === visit && !document.hidden) visit.lock = lock;
      else await release(lock);
    } catch { /* Optional: power-saving policy can refuse the request. */ }
    finally { visit.pending = false; }
  }

  function enter() {
    if (active) return;
    returningFocus = false;
    active = { wasFullscreen: false, lock: null, pending: false };
    document.documentElement.setAttribute('data-blackout', '');
    if (theme) theme.content = '#000000';
    room.hidden = true;
    cover.hidden = false;
    cover.focus({ preventScroll: true });
    fillDisplay();
    keepAwake(active);
  }

  function leave() {
    if (!active) return;
    const visit = active;
    active = null;
    returningFocus = true;
    const exited = exitOwnFullscreen();
    cover.hidden = true;
    room.hidden = false;
    document.documentElement.removeAttribute('data-blackout');
    if (theme) theme.content = paperColor;
    release(visit.lock);
    exited.then(focusAfterReturn);
  }

  function fullscreenChanged() {
    if (fullscreen() === cover) {
      if (active) active.wasFullscreen = true;
      else exitOwnFullscreen();
    } else if (active?.wasFullscreen) leave();
    else focusAfterReturn();
  }

  button.addEventListener('click', enter);
  cover.addEventListener('click', leave); // A tap produces one click, not two exit events.
  cover.addEventListener('mousedown', (event) => {
    if (event.button === 1) event.preventDefault();
  });
  cover.addEventListener('auxclick', (event) => {
    if (event.button !== 1) return;
    event.preventDefault();
    leave();
  });
  cover.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    leave();
  });
  document.addEventListener('keydown', (event) => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ') && (active || event.target === button)) {
      event.preventDefault();
      return;
    }
    if (!active) return;
    event.preventDefault();
    leave();
  });
  document.addEventListener('fullscreenchange', fullscreenChanged);
  document.addEventListener('webkitfullscreenchange', fullscreenChanged);
  document.addEventListener('visibilitychange', () => { if (active && !document.hidden) keepAwake(active); });
  window.addEventListener('pagehide', leave);
})();
