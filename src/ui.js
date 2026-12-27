// Normalized placement within a square viewport keeps the same crop in
// Chats, Stories, the rotating preview and the discussion.
const focus = {
  max: [0.5, 0.324, 0.64],
  leo: [0.43, 0.354, 0.84],
  anna: [0.56, 0.5, 1],
  mia: [0.5, 0.507, 1],
  june: [0.5, 0.424, 0.84],
  sam: [0.5, 0.52, 1],
  alice: [0.5, 0.66, 570 / 1080],
};
function avatar(key, x, y, r) {
  const img = images[key],
    w = img.naturalWidth,
    h = img.naturalHeight;
  const [cx, cy, ratio] = focus[key] || [0.5, 0.5, 1];
  const side = min(w, h) * ratio;
  const left = max(0, min(w - side, cx * w - side / 2)),
    top = max(0, min(h - side, cy * h - side / 2));
  clip(x - r, y - r, 2 * r, 2 * r, r, () =>
    c.drawImage(img, left, top, side, side, x - r, y - r, 2 * r, 2 * r),
  );
  dot(x, y, r - 0.35, '#ffffff25', 0.7);
}
function badge(x, y, n, color = accent, label = white) {
  dot(x, y, 9.8, color);
  txt(n, x, y + 4.5, 12.6, 530, label);
}
function glass(x, y, w, h, tint = '#eaf5ffe0', r = h / 2) {
  let scale = Math.abs(c.getTransform().a);
  c.save();
  c.shadowColor = '#182f5130';
  c.shadowBlur = 11 * scale;
  c.shadowOffsetY = 3 * scale;
  rect(x, y, w, h, r, linear(x, y, x, y + h, '#ffffffef', tint, '#f7fcffdf'));
  c.restore();
  rect(
    x + 0.7,
    y + 0.7,
    w - 1.4,
    h - 1.4,
    r - 0.7,
    linear(x, y, x + w * 0.3, y + h, '#ffffff', '#ffffffe0', '#ffffff54', '#ffffffb9'),
    1.35,
  );
}
const kbH = 284;
function keys(page, upper) {
  let out = [];
  const rows =
    page === 0
      ? ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
      : page === 1
        ? ['1234567890', '-/:;()$&@"', ".,?!'"]
        : ['[]{}#%^*+=', '_\\|~<>€£¥•', ".,?!'"];
  rows.forEach((s, i) =>
    [...s].forEach((v, j) => {
      let pitch = i === 2 && page ? 55 : 39.7;
      out.push([
        upper ? v.toUpperCase() : v,
        201 + (j - (s.length - 1) * 0.5) * pitch,
        34 + i * 53,
        pitch - 5.3,
      ]);
    }),
  );
  return [
    ...out,
    [page ? (page === 1 ? '#+=' : '123') : 'shift', 26, 140, 43],
    ['del', 376, 140, 43],
    [page ? 'ABC' : '123', 49, 193, 88],
    ['space', 201, 193, 205],
    ['return', 353, 193, 88],
  ];
}
const keyCache = new Map();
function keyboard(y, page, upper, pressed, pressure = 1) {
  let idx = page + ':' + upper;
  if (!keyCache.has(idx))
    keyCache.set(
      idx,
      layer(W, kbH, 3, () => {
        c.lineJoin = c.lineCap = 'round';
        rect(0, 0, W, kbH, 0, linear(0, 0, 0, kbH, '#36363b', '#303034', '#29292c'));
        for (const [k, x, v, w] of keys(page, upper)) {
          rect(x - w / 2, v - 21, w, 44.5, 8, '#141418');
          rect(
            x - w / 2,
            v - 21,
            w,
            43,
            8,
            k.length === 1 || k === 'space' || (k === 'shift' && upper) ? '#65656a' : '#49494e',
          );
          if (k === 'shift')
            at(x, v, 0, 1, () => path('M-11 1L0 -10L11 1H6V9H-6V1Z', white, upper ? 0 : 1.45));
          else if (k === 'del')
            at(x, v, 0, 1, () =>
              path('M-12 0L-5 -8H9Q12 -8 12 -5V5Q12 8 9 8H-5Z M-1 -3L5 3M-1 3L5 -3', white, 1.55),
            );
          else txt(k, x, v + (k.length > 1 ? 5.7 : 7.3), k.length > 1 ? 16.3 : 22.3, 407, white, 'center', 0);
        }
        dot(37, 246, 12, '#f0f0f5', 1.8);
        dot(33, 243, 1.6, '#f0f0f5');
        dot(41, 243, 1.6, '#f0f0f5');
        path('M31 248Q37 257 43 248', '#f0f0f5', 1.75);
        rect(361, 233, 9, 17, 5, '#f0f0f5', 2);
        path('M357 246A8.5 8.5 0 0 0 374 246M365.5 255V260', '#f0f0f5', 2);
      }),
    );
  c.drawImage(keyCache.get(idx), 0, y, W, kbH);
  const key = keys(page, upper).find((v) => v[0] === pressed);
  if (key) {
    const [k, x, v, w] = key;
    fade(pressure, () => rect(x - w / 2, y + v - 21, w, 43, 8, '#ffffff40'));
    if (k.length === 1) {
      const a = max(28, min(x, W - 28));
      fade(pressure, () =>
        at(a, y + v - 8, 0, 0.72 + pressure * 0.28, () => {
          glass(-24, -60, 48, 57, '#ffffff', 13);
          txt(k, 0, -21, 29, 441);
        }),
      );
    }
  }
}
function touch(t, x, y, size = 1) {
  if (t < -0.56 || t > 0.21) return;
  const open = smooth((t + 0.56) / 0.23),
    press = smooth((t + 0.29) / 0.17),
    release = smooth((t + 0.03) / 0.23);
  const r = 64 * size * open * (1 - 0.47 * press + 0.16 * release);
  if (r < 0.8) return;
  // A translucent contact ring contracts just before the UI responds.
  c.save();
  if ('filter' in c) c.filter = 'blur(' + max(0.35, c.getTransform().a * 1.05) + 'px)';
  const tint = linear(x, y - r, x, y + r, '#9caecc', '#c4d2ec', '#9ebae8');
  fade(0.65 * open * (1 - release), () => dot(x, y, r, tint, 0.47 * r));
  c.restore();
}
const blue = '#389bff',
  dim = '#98989f',
  red = '#ff4260',
  base = '#171719';
function frost(x, y, w, h, r = h / 2, color = '#303033') {
  rect(x, y, w, h, r, color);
  rect(
    x + 0.45,
    y + 0.45,
    w - 0.9,
    h - 0.9,
    r - 0.45,
    linear(x, y, x + w * 0.14, y + h, '#ffffff50', '#ffffff0e', '#ffffff06', '#ffffff25'),
    0.9,
  );
}
function wander(x, y, r) {
  at(x, y, 0, r / 30, () => {
    dot(0, 0, 30, linear(0, -30, 4, 30, '#ffb045', '#ff5625', '#fa4042'));
    dot(10, -10, 5.5, '#fff6bb');
    path('M-23 11L-6 -14L4 1L10 -6L23 11L10 3L6 8L-6 -3L-13 9L-6 3L2 12Z', white);
  });
}
function icon(key, x, y, scale = 1, color = white, width = 1.85) {
  const paths = {
    close: 'M-8 -8L8 8M8 -8L-8 8',
    search: 'M6 6L11 11M8 -1A9 9 0 1 1-10 -1A9 9 0 1 1 8 -1',
    compose: 'M3 -9H-6Q-10 -9 -10 -5V6Q-10 10 -6 10H5Q9 10 9 6V-2M-2 2L10 -10',
    plus: 'M0 -7V7M-7 0H7',

    share: 'M-11 9Q-10 -3 1 -5V-10L12 -.5L1 10V4Q-4 3 -11 9Z',
    repost: 'M-8 3V-3Q-8 -7 -4 -7H4L.5 -10.5M4 -7L.5 -3.5M8 -3V3Q8 7 4 7H-4L-.5 10.5M-4 7L-.5 3.5',
    comment:
      'M-10.8 0C-10.8 -6 -6 -10.2 0 -10.2C6 -10.2 10.8 -6 10.8 0C10.8 2.4 10.2 4 9 5.7L10.6 10.4L5 9C-2 12.5 -10.8 8 -10.8 0Z',
    heart:
      'M0 10.2C-4 7.3 -11 2.6 -11 -3.6C-11 -10.4 -3.6 -12 0 -6.5C3.6 -12 11 -10.4 11 -3.6C11 2.6 4 7.3 0 10.2Z',
    mute: 'M-4 -5H-8Q-11 -5 -11 -2V2Q-11 5 -8 5H-4L2 10Q3 11 3 9V-9Q3 -11 2 -10ZM7 -3L13 3M7 3L13 -3',
    send: 'M0 9V-8M-7 -1L0 -8L7 -1',
    tick: 'M-6 0L-2 4L6 -4',
    sort: 'M-9 -6H9M-9 0H4M-9 6H-1',
  };
  at(x, y, 0, scale, () => path(paths[key], color, width));
}
function verified(x, y) {
  at(x, y, 0, 1, () => {
    for (let j = 0; j < 10; j++) dot(5.1 * cos((TAU * j) / 10), 5.1 * sin((TAU * j) / 10), 2.6, blue);
    dot(0, 0, 6, blue);
    icon('tick', 0, 0, 0.53, white, 3);
  });
}
// Story indicators share counts and gradients across the tray and the chat list.
const storyCounts = { wander: 1, mia: 3, leo: 3, anna: 1, max: 1 };
function storyRing(id, x, y, r) {
  const count = storyCounts[id];
  if (!count) return;
  const ring = linear(x, y - r, x, y + r, '#37d5a5', '#11a5fc', '#3285ff');
  const gap = count > 1 ? 2.45 / r : 0;
  for (let i = 0; i < count; i++) {
    c.beginPath();
    c.arc(x, y, r, (TAU * i) / count + gap, (TAU * (i + 1)) / count - gap);
    paint(ring, r > 30.5 ? 2.4 : 2.2);
  }
}
function chats() {
  c.lineJoin = c.lineCap = 'round';
  rect(0, 0, W, H, 0, base);
  frost(14, 61, 51, 39);
  txt('Edit', 39.5, 86, 16, 480, white);
  txt('Chats', M, 87, 18, 680, white);
  frost(303, 61, 85, 40);
  dot(325, 81, 10, '#eee', 1.65);
  icon('plus', 325, 81, 0.8);
  icon('compose', 366, 81, 0.93);
  const family = [
    ['alice', 'My Story'],
    ['wander', 'Wander'],
    ['mia', 'Mia'],
    ['leo', 'Leo'],
    ['anna', 'Anna'],
    ['max', 'Max'],
  ];
  family.forEach(([id, label], i) => {
    let x = 43 + i * 77;
    storyRing(id, x, 149, 32);
    if (i !== 1) avatar(id, x, 149, 29);
    if (!i) {
      dot(x + 22, 169, 12, base);
      dot(x + 22, 169, 10, blue);
      icon('plus', x + 22, 169, 0.78);
    }
    txt(label, x, 199, 12.7, 450, i ? white : '#c7c7cb');
  });
  rect(12, 214, 378, 41, 21, '#2a2a2c');
  icon('search', 169, 234, 0.74, dim, 2.4);
  txt('Search', 182, 240, 16.8, 405, dim, 'left');
  folders();
  const rows = [
    { id: 'max', name: 'Max', message: 'That skyline was unreal', time: '9:41', pinned: true, online: true },
    {
      id: 'leo',
      name: 'Leo',
      message: 'I’ll meet you at the station',
      time: '9:39',
      pinned: true,
      read: true,
    },
    {
      id: 'anna',
      name: 'Anna',
      message: 'Can you send me the photos?',
      time: '9:38',
      unread: 2,
      online: true,
      premium: true,
    },
    { id: 'mia', name: 'Mia', message: 'We just landed!', time: '9:33', read: true },
    { id: 'june', name: 'June', message: 'The lights just came on', time: '9:26', unread: 2 },
    { id: 'sam', name: 'Sam', message: 'I saved you a seat', time: '9:17', read: true },
    { id: 'berry', name: 'Kate', message: 'Coffee before the flight?', time: '8:56', unread: 1 },
    { id: 'frog', name: 'Pepe', message: 'See you tomorrow', time: '8:41', unread: 1 },
  ];
  const left = 82,
    right = W - 14,
    pitch = 72,
    start = 311;
  rows.forEach(({ id, name, message, time, pinned, read, online, premium, unread }, i) => {
    const y = start + pitch * (i + 0.5),
      rowColor = pinned ? '#1e1e21' : base;
    rect(0, y - pitch / 2, W, pitch, 0, rowColor);
    storyRing(id, 41, y, 30);
    avatar(id, 41, y, storyCounts[id] ? 27 : 28);
    if (online) {
      dot(62, y + 19, 7.2, rowColor);
      dot(62, y + 19, 5.4, '#37ce61');
    }
    const nameWidth = txt(name, left, y - 5, 17, 620, white, 'left');
    if (premium) imageAt('premiumbadge', left + nameWidth + 11, y - 11, 14);
    txt(message, left, y + 19, 15.3, 423, '#a2a2a9', 'left', -0.022, 273);
    // Position the visible checkmarks relative to the measured timestamp.
    const timeWidth = txt(time, right, y - 6, 13.4, 425, '#a2a2a9', 'right', -0.012);
    if (read) imageAt('readchecks', right - timeWidth - 12.5, y - 11, 22);
    if (pinned) imageAt('badgepin', right - 9.5, y + 13.5, 20);
    if (unread) badge(right - 10, y + 13.5, unread, blue);
  });
  // Draw dividers last, snapped to device pixels. No subsequent row can paint over one.
  const scale = c.getTransform().a,
    thick = Math.ceil(scale * 0.94) / scale;
  for (let i = 1; i < rows.length; i++) {
    const bottom = round((start + i * pitch) * scale) / scale;
    rect(left, bottom - thick, W - left, thick, 0, '#444448');
  }
  rect(0, 745, W, 129, 0, linear(0, 745, 0, 874, '#16161a00', '#151519d9', '#101014'));
  frost(16, 785, 295, 65, 33, '#29292cf7');
  frost(323, 785, 64, 65, 33, '#29292cf7');
  icon('search', 355, 817, 1.12);
  rect(164, 788, 72, 59, 30, '#151518');
  dot(56, 809, 11, white);
  dot(56, 806, 4, base);
  rect(49, 811, 14, 7, 4, base);
  at(128, 809, 0, 1, () =>
    path('M-11 -8Q-8 -13 -6 -10L-3 -5Q-2 -3 -5 -2Q-3 3 2 5Q3 2 5 3L10 6Q13 8 8 11Q-6 11 -11 -8Z', white),
  );
  icon('comment', 204, 812, 0.96, blue, 0);
  dot(196, 806, 10, '#151518', 3);
  at(196, 806, 0, 1, () => {
    c.scale(-1, 1);
    icon('comment', 0, 0, 0.95, blue, 0);
  });
  avatar('alice', 271, 809, 12);
  ['Contacts', 'Calls', 'Chats', 'Settings'].forEach((v, i) =>
    txt(v, 56 + i * 72, 837, 11.3, 540, i === 2 ? blue : white),
  );
}

function folders() {
  frost(12, 266, 378, 38, 19, '#222225');
  rect(14, 268, 54, 34, 17, '#414145');
  txt('All', 41, 290, 14.4, 570, white);
  const tabs = [['Friends', 4, '#545459'], ['Family', 2, blue], ['Work'], ['Travel']];
  const pieces = tabs.map(([label, count, color]) => ({
    label,
    count,
    color,
    w: measure(label, 14.4, 570) + (count ? 22 : 0),
  }));
  const gap = (388 - 68 - pieces.reduce((a, t) => a + t.w, 0)) / (pieces.length + 1);
  let x = 68;
  for (const { label, count, color, w } of pieces) {
    x += gap;
    txt(label, x, 290, 14.4, 570, white, 'left', -0.02);
    if (count) {
      dot(x + w - 9, 285, 8.7, color);
      txt(count, x + w - 9, 289, 11.8, 580, white);
    }
    x += w;
  }
}
