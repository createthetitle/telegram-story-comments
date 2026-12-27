// The same draw functions power the movie and the pointer-driven prototype.
// All comments are local to this tab. The story is paused inside the sheet.
const entry = document.getElementById('entry');
entry.inputMode = 'none';
entry.maxLength = 80;
const demo = { posts: [], likes: new Set(), love: false, newest: false };
let L,
  drag = null;
const now = () => performance.now() / 1000;
function resetUI() {
  L = {
    opening: -99,
    closing: -99,
    sheetAt: -99,
    hideAt: -99,
    kbdAt: -99,
    blurAt: -99,
    born: -99,
    pressed: -99,
    likedAt: -99,
    clock: 0,
    tick: now(),
    shift: true,
    page: 0,
    offset: 0,
    paused: false,
    scrollV: 0,
  };
  entry.value = '';
}
function startStory() {
  resetUI();
  L.opening = now();
  interactive(performance.now());
}
function tryDemo() {
  live = true;
  button.textContent = 'Replay demo';
  startStory();
}
function replay() {
  entry.blur();
  live = false;
  button.textContent = 'Try it yourself';
  start = 0;
  previousFrame = '';
  drag = null;
}
button.addEventListener('click', () => (live ? replay() : tryDemo()));
function getRows() {
  return [...demo.posts, ...(demo.newest ? [...entries].reverse() : entries)];
}
function interactive(stamp) {
  const t = stamp / 1000,
    dt = max(0, min(0.065, t - L.tick));
  L.tick = t;
  const showing = L.opening > L.closing,
    reading = L.sheetAt > L.hideAt,
    typing = L.kbdAt > L.blurAt;
  const f = enter(t, L.opening, 0.46) * (showing ? 1 : 1 - flow(t, L.closing, L.closing + 0.48)),
    q = slide(t, L.sheetAt, 0.56) * (reading ? 1 : 1 - flow(t, L.hideAt, L.hideAt + 0.4)),
    ky = slide(t, L.kbdAt, 0.42) * (typing ? 1 : 1 - flow(t, L.blurAt, L.blurAt + 0.32));
  if (!reading && showing && !L.paused && !drag) L.clock += dt;
  if (L.clock >= 23 && showing && !reading) L.closing = t;
  let age = t - L.born,
    ageLike = t - L.likedAt;
  const u = max(0, L.clock - 0.2) / 2.55,
    rows = getRows();
  const s = {
    newest: demo.newest,
    open: f,
    preview: slide(t, L.opening + 0.2, 0.56),
    zoom: 0,
    progress: clamp(L.clock / 23),
    sheet: q,
    keyboard: ky,
    turn: floor(u) + flow(u % 1, 0.78, 1),
    cards: demo.posts.length ? [demo.posts[0], entries[2], entries[0]] : entries.slice(0, 3),
    rows,
    total: rows.length,
    love: demo.love,
    liked: [...demo.likes],
    pulse: L.pulse,
    burst: clamp(ageLike / 0.47),
    added: age < 1.6,
    insert: slide(age, 0, 0.53),
    flash: 1 - ramp(age, 0.27, 1.3),
    draft: entry.value,
    upper: L.shift,
    keyPage: L.page,
    key: t - L.pressed < 0.112 ? L.key : null,
    strength: 1 - ramp(t - L.pressed, 0.05, 0.112),
    cursor: t % 1 < 0.6,
  };
  const g = layout(s);
  if (!drag) {
    L.offset += L.scrollV * dt;
    L.scrollV *= Math.exp(-dt * 9);
  }
  const maxScroll = max(0, rows.length * step - (g.end - g.first));
  s.offset = L.offset = min(maxScroll, max(0, L.offset));
  L.frame = s;
  return s;
}
function showComments() {
  L.sheetAt = now();
  L.offset = 0;
  L.scrollV = 0;
  L.paused = false;
}
function hideComments() {
  L.hideAt = now();
  hideKeys();
}
function focusEditor(prefix = '') {
  if (prefix) entry.value = prefix;
  L.shift = !entry.value;
  L.page = 0;
  if (L.kbdAt <= L.blurAt) L.kbdAt = now();
  entry.focus({ preventScroll: true });
  entry.setSelectionRange(entry.value.length, entry.value.length);
}
function hideKeys() {
  entry.blur();
  L.blurAt = now();
}
function send() {
  const val = entry.value.trim();
  if (!val) return;
  const post = mine(val);
  post.uid = 'local-' + demo.posts.length;
  demo.posts.unshift(post);
  L.born = now();
  L.offset = L.scrollV = L.clock = 0;
  entry.value = '';
  hideKeys();
}
function likePost(v) {
  const k = idOf(v);
  if (demo.likes.has(k)) demo.likes.delete(k);
  else demo.likes.add(k);
  L.pulse = v;
  L.likedAt = now();
}
function keyHit(x, y) {
  let hit = keys(L.page, L.shift).find(([key, u, v, w]) => abs(u - x) <= w / 2 + 2.6 && abs(v - y) <= 25);
  if (!hit) return;
  let k = hit[0];
  L.pressed = now();
  L.key = k;
  if (k === 'shift') L.shift = !L.shift;
  else if (k === 'del') entry.value = Array.from(entry.value).slice(0, -1).join('');
  else if (k === 'return') send();
  else if (['ABC', '123', '#+='].includes(k)) L.page = ['ABC', '123', '#+='].indexOf(k);
  else if (entry.value.length < entry.maxLength) {
    entry.value += k === 'space' ? ' ' : k;
    L.shift = false;
  }
}
function act(x, y) {
  const s = L.frame;
  if (!s) return;
  if (L.closing >= L.opening) {
    if (y > 106 && y < 210 && x > 80 && x < 161) startStory();
    return;
  }
  if (L.sheetAt <= L.hideAt) {
    if (y < 126 && x > 351) L.closing = now();
    else if (y > 775 && y < 850 && x >= 309) demo.love = !demo.love;
    else if ((y > 695 && y <= 775) || (y > 775 && y < 850 && x > 225 && x < 309)) showComments();
    else if (y > 135 && y < 691) L.paused = !L.paused;
    return;
  }
  const g = layout(s),
    typing = L.kbdAt > L.blurAt;
  if (y < g.top || (y < g.first && x > 320)) {
    hideComments();
    return;
  }
  if (y < g.first) {
    if (x < 69) {
      demo.newest = !demo.newest;
      L.offset = L.scrollV = 0;
    }
    return;
  }
  if (typing && y >= H - kbH) {
    keyHit(x, y - H + kbH);
    return;
  }
  if (y > g.end) {
    if (x > 340 && entry.value.trim()) send();
    else focusEditor();
    return;
  }
  let ry = y - g.first + s.offset,
    j = floor(ry / step),
    v = s.rows[j];
  if (!v) return;
  if (x > 338) likePost(v);
  else if (ry % step > 46 && x < 144) focusEditor('@' + v.name + ' ');
  else if (typing) hideKeys();
}
function pos(e) {
  let r = view.getBoundingClientRect();
  return [
    ((view.width * (e.clientX - r.left)) / r.width - ox) / uiScale,
    ((view.height * (e.clientY - r.top)) / r.height - oy) / uiScale,
  ];
}
view.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  let [x, y] = pos(e);
  if (!live) {
    tryDemo();
    return;
  }
  if (!e.isPrimary || x < 0 || x > W || y < 0 || y > H) return;
  view.setPointerCapture(e.pointerId);
  drag = {
    x,
    y,
    at: now(),
    py: y,
    offset: L.offset,
    canScroll: L.frame?.sheet > 0.98 && y >= layout(L.frame).first && y < layout(L.frame).end,
  };
  L.scrollV = 0;
});
view.addEventListener('pointermove', (e) => {
  if (!live || !drag || !e.isPrimary) return;
  const [x, y] = pos(e);
  if (drag.canScroll) {
    L.offset = drag.offset + drag.y - y;
    L.scrollV = max(-1250, min(1250, (drag.py - y) * 40));
    drag.py = y;
  }
});
view.addEventListener('pointerup', (e) => {
  if (!drag || !live || !e.isPrimary) return;
  const [x, y] = pos(e),
    d = drag;
  drag = null;
  if (abs(y - d.y) < 9 && abs(x - d.x) < 12 && now() - d.at < 0.55) act(x, y);
  else if (y - d.y > 60 && (!d.canScroll || d.offset < 1)) {
    if (L.sheetAt > L.hideAt) hideComments();
    else L.closing = now();
  } else if (d.y - y > 45 && L.sheetAt <= L.hideAt && L.opening > L.closing) showComments();
});
view.addEventListener('pointercancel', () => (drag = null));
view.addEventListener(
  'wheel',
  (e) => {
    if (live && L.sheetAt > L.hideAt) {
      e.preventDefault();
      L.offset += e.deltaY;
      L.scrollV = 0;
    }
  },
  { passive: false },
);
entry.addEventListener('input', () => {
  L.shift = !entry.value;
});
document.addEventListener('keydown', (e) => {
  if (!live) return;
  if (e.key === 'Escape') {
    if (L.kbdAt > L.blurAt) hideKeys();
    else if (L.sheetAt > L.hideAt) hideComments();
    else if (L.opening > L.closing) L.closing = now();
    else replay();
  } else if (e.key === 'Enter' && !e.isComposing) {
    if (e.target === button) return;
    e.preventDefault();
    if (L.kbdAt > L.blurAt) send();
    else if (L.sheetAt > L.hideAt) focusEditor();
    else if (L.opening > L.closing) showComments();
    else startStory();
  } else if (e.key === ' ' && e.target !== entry) {
    e.preventDefault();
    L.paused = !L.paused;
  }
});
