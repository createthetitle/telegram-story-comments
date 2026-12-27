const photoH = 714,
  topY = 59,
  rowY = 807;
const entries = [
  { key: 'anna', name: 'Anna', body: 'Those houses look so cozy', time: '18m', likes: 86 },
  { key: 'max', name: 'Max', body: 'Love that blue glow', time: '14m', likes: 64 },
  { key: 'mia', name: 'Mia', body: 'Which city is this?', time: '12m', likes: 42 },
  { key: 'leo', name: 'Leo', body: 'I miss this view', time: '9m', likes: 29 },
  { key: 'june', name: 'June', body: 'Like a still from a movie', time: '8m', likes: 17 },
  { key: 'frog', name: 'Pepe', body: 'Imagine living right there', time: '6m', likes: 12 },
  { key: 'sam', name: 'Sam', body: 'Did you take this on your phone?', time: '4m', likes: 7 },
  { key: 'berry', name: 'Kate', body: 'Adding this to my list', time: '2m', likes: 5 },
];
function mine(body) {
  return { key: 'alice', name: 'You', body, time: 'now', likes: 0 };
}
let photo, haze, chatsLayer;
function prepare() {
  const ratio = movie ? 4 : 2.5;
  photo = layer(W, photoH, ratio, () => {
    const shot = images.sanfrancisco;
    const scale = max(W / shot.width, photoH / shot.height);
    const w = shot.width * scale,
      h = shot.height * scale;
    c.drawImage(shot, (W - w) / 2, (photoH - h) / 2, w, h);
    rect(0, 0, W, 151, 0, linear(0, 0, 0, 151, '#00000099', '#00000039', '#00000000'));
    rect(0, 520, W, 194, 0, linear(0, 520, 0, 714, '#00000000', '#00000018', '#09080666'));
  });
  haze = layer(W, H, 1, () => {
    c.filter = 'blur(34px) saturate(135%)';
    c.drawImage(photo, -55, -100, 512, 1030);
    c.filter = 'none';
    rect(0, 0, W, H, 0, '#090a11a6');
  });
  prepareGlass();
  chatsLayer = layer(W, H, ratio, chats);
}
function measure(s, sz = 15, weight = 460) {
  c.save();
  c.font = weight + ' ' + sz + 'px -apple-system, BlinkMacSystemFont, Inter,sans-serif';
  if ('letterSpacing' in c) c.letterSpacing = -0.02 * sz + 'px';
  let v = c.measureText(s).width;
  c.restore();
  return v;
}
function ellipsize(str, limit, sz = 15, weight = 460) {
  if (measure(str, sz, weight) <= limit) return str;
  let a = Array.from(str);
  while (a.length && measure(a.join('') + '…', sz, weight) > limit) a.pop();
  return a.join('') + '…';
}
const mod = (n, d) => ((n % d) + d) % d;
function wheel(s) {
  const cards = s.cards || entries.slice(0, 3),
    n = cards.length,
    spin = s.turn,
    i = floor(spin),
    k = spin - i,
    a = cards[mod(i, n)],
    b = cards[mod(i + 1, n)];
  const name = (e) => ellipsize(e.body, 290),
    A = name(a),
    B = name(b);
  const w = lerp(measure(A), measure(B), k) + 28,
    x = 71,
    y = 673;
  at(37, y, 0, 1, () => {
    // Three positions on a tilted wheel. Far avatars are dimmed and drawn first.
    const dots = cards
      .map((e, j) => {
        const angle = ((j - spin) * TAU) / n - 0.48,
          depth = (1 + cos(angle + 0.48)) / 2;
        return { key: e.key, x: 18 * cos(angle), y: -17 * sin(angle), r: 9 + 6 * depth, d: depth };
      })
      .sort((a, b) => a.d - b.d);
    for (const j of dots)
      fade(0.46 + 0.54 * j.d, () => {
        dot(j.x, j.y, j.r + 1.35, '#171313ed');
        avatar(j.key, j.x, j.y, j.r);
        dot(j.x, j.y, j.r, '#ffffff3b', 0.65);
      });
  });
  const p = new Path2D(
    'M' +
      (x + 19) +
      ' ' +
      (y - 20) +
      'h' +
      (w - 39) +
      'a20 20 0 0 1 0 40h' +
      -(w - 39) +
      'q-7 0 -11 -3q-5 3 -12 3q5 -5 5 -11a20 20 0 0 1 18 -29Z',
  );
  c.save();
  c.shadowColor = '#08050952';
  c.shadowBlur = 5 * c.getTransform().a;
  c.fillStyle = '#201c1a6a';
  c.fill(p);
  c.restore();
  c.save();
  c.clip(p);
  const texture = lensTexture(w, x, y, k);
  c.drawImage(texture, x - 6, y - 21, w + 7, 42);
  const speed = 4 * k * (1 - k);
  function label(v, offset, alpha) {
    fade(alpha, () => {
      if (speed > 0.08) c.filter = 'blur(' + c.getTransform().a * 1.35 * speed + 'px)';
      c.shadowColor = '#00000096';
      c.shadowBlur = 1.75 * c.getTransform().a;
      c.shadowOffsetY = 0.6 * c.getTransform().a;
      txt(v, x + 14, y + 5.25 + offset, 15, 460, white, 'left', -0.02);
    });
  }
  label(A, -29 * k, 1 - smooth(k));
  label(B, 29 * (1 - k), smooth(k));
  c.restore();
}
function storyFrame(s) {
  let f = s.open,
    q = s.sheet,
    ky = s.keyboard;
  const fit = 1 - q * (0.635 + (0.195 - reclaimed / photoH) * ky),
    r = 1 - f,
    w = W * f * fit,
    h = photoH * f * fit,
    x = lerp(120, M, f) - w / 2,
    y = lerp(149, topY + q * 5, f) - h * r * 0.1;
  const radius = lerp(30, 12, f);
  fade(smooth((f - 0.07) / 0.45), () =>
    clip(x, y, w, h, min(w / 2, radius), () => {
      c.translate(x, y);
      c.scale(f * fit, f * fit);
      c.drawImage(photo, 0, 0, W, photoH);
      fade(smooth((f - 0.48) / 0.49) * (1 - q), () => {
        rect(8, 8, 386, 2.1, 1, '#ffffff60');
        rect(8, 8, 386 * s.progress, 2.1, 1, white);
        txt('Wander', 54, 32, 14.4, 610, white, 'left', -0.024);
        verified(119, 27);
        txt('24 minutes ago', 54, 48, 11.8, 420, '#ffffffd6', 'left', -0.01);
        icon('mute', 290, 34, 0.97);
        dot(335, 34, 10, white, 1.7);
        for (let dx of [-5, 0, 5]) dot(335 + dx, 34, 1.45, white);
        icon('close', 377, 34, 1.04);
      });
      fade((1 - q) * s.preview, () =>
        at(48, 673 + (1 - s.preview) * 14, 0, 0.86 + 0.14 * s.preview, () => {
          c.translate(-48, -673);
          wheel(s);
        }),
      );
    }),
  );
  if (f > 0 && q > 0) rect(x + 0.3, y + 0.3, w - 0.6, h - 0.6, 12, '#ffffff44', 0.7);
  fade(1 - q, () => wander(lerp(120, x + 28 * f, f), lerp(149, y + 34 * f, f), lerp(29, 16, f)));
  fade(smooth((f - 0.58) / 0.42) * (1 - q), () =>
    at(0, rowY + 18 * r, 0, 1, () => {
      at(31, 0, 0, 1, () => {
        path('M-11 0Q-1 -14 11 0Q0 14 -11 0Z', white, 1.8);
        dot(0, 0, 3.8, white);
      });
      txt('6.1K', 49, 5.3, 15.4, 450, white, 'left', -0.008);
      icon('share', 137, 0, 0.98);
      icon('repost', 191, 0, 1.04);
      txt('9', 208, 5.3, 15.3, 440, white, 'left');
      const hot = s.glow || 0;
      fade(hot, () => dot(262, 0, 26, radial(262, 0, 26, '#228dff65', '#228dff00')));
      icon('comment', 262, 0, 1 + 0.12 * hot, white, 1.95);
      txt(String(s.total), 280, 5.3, 15.3, 470, white, 'left');
      icon('heart', 332, 0, 1.02, s.love ? red : white, s.love ? 0 : 1.9);
      txt(s.love ? '372' : '371', 350, 5.3, 15.3, 450, white, 'left');
    }),
  );
}
