// Refract the story itself. Coordinates are in the photo's local space.
// Two prefiltered levels keep the lettering readable without losing the
// smaller, brighter detail reflected along the curved glass surface.
let optics;
const lenses = new Map();
function prepareGlass() {
  const ratio = movie ? 4 : 2;
  const y = 608;
  function level(blur) {
    const src = layer(W, photoH - y, ratio, () => {
      c.filter = 'blur(' + blur * ratio + 'px)';
      c.drawImage(photo, 0, -y, W, photoH);
    });
    return src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  }
  optics = { ratio, top: y, sharp: level(0.64), soft: level(4.6) };
  lenses.clear();
}
// Distance to the two curved segments forming the tail of a Telegram bubble.
// The tail joins the left circular cap at height 9 and the lower lip at 17.
function tailDistance(u, v) {
  let a = Infinity;
  for (let j = 0; j < tail.length; j += 4) {
    const dx = u - tail[j],
      dy = v - tail[j + 1],
      tx = tail[j + 2],
      ty = tail[j + 3];
    const t = clamp((dx * tx + dy * ty) / (tx * tx + ty * ty));
    a = min(a, (dx - t * tx) ** 2 + (dy - t * ty) ** 2);
  }
  return Math.sqrt(a);
}
const tail = [];
function curve(ax, ay, bx, by, cx, cy) {
  let x = ax,
    y = ay;
  for (let j = 1; j <= 16; j++) {
    const t = j / 16,
      k = 1 - t,
      a = k * k * ax + 2 * k * t * bx + t * t * cx,
      b = k * k * ay + 2 * k * t * by + t * t * cy;
    tail.push(x, y, a - x, b - y);
    x = a;
    y = b;
  }
}
curve(1, 9, 1, 15, -4, 20);
curve(-4, 20, 3, 20, 8, 17);
curve(8, 17, 12, 20, 19, 20);
function surface(u, v, w) {
  if (v > 6 && u < 19) {
    const d = tailDistance(u, v);
    if (v * 2 > 19 - u) return d;
    return min(d, 20 - Math.hypot(u - 19, v));
  }
  return 20 - Math.hypot(u < 19 ? u - 19 : max(0, u - (w - 20)), v);
}
function lensTexture(width, x, y, phase) {
  const { ratio: r, top, sharp, soft } = optics;
  const w = round(width * r) / r;
  const key = [w, round(phase * 50)].join(':');
  if (lenses.has(key)) return lenses.get(key);
  const rw = round((w + 7) * r),
    rh = 42 * r,
    stride = W * r;
  const sheet = document.createElement('canvas');
  sheet.width = rw;
  sheet.height = rh;
  const ctx = sheet.getContext('2d'),
    img = ctx.createImageData(rw, rh),
    output = img.data;
  const ior = 1.48;
  for (let j = 0; j < rh; j++) {
    const v = (j + 0.5) / r - 21;
    for (let i = 0; i < rw; i++) {
      const u = (i + 0.5) / r - 6;
      let d = surface(u, v, w);
      if (d < -1.3) continue;
      d = max(d, 0);
      let nx = 0,
        ny = 0;
      if (d < 10) {
        nx = surface(u - 0.35, v, w) - surface(u + 0.35, v, w);
        ny = surface(u, v - 0.35, w) - surface(u, v + 0.35, w);
        const norm = Math.hypot(nx, ny) || 1;
        nx /= norm;
        ny /= norm;
      }
      // A circular bevel bends incident rays according to Snell's law.
      const slope = clamp(1 - d / 9.3),
        angle = Math.asin(slope * 0.998);
      const bend = angle - Math.asin(Math.sin(angle) / ior);
      const offset = 17 * Math.tan(bend);
      const sx = (x + u - (u - w * 0.5) * 0.043 - nx * offset) * r - 0.5,
        sy = (y - top + v * 0.93 - ny * offset) * r - 0.5;
      const ix = floor(sx),
        iy = floor(sy),
        fx = sx - ix,
        fy = sy - iy;
      const p = 4 * (iy * stride + ix);
      const edge = 1 - smooth((d - 0.55) / 7.35);
      const fresnel = 0.04 + 0.96 * pow(1 - Math.cos(angle), 5);
      const glint = pow(max(0, -nx * 0.56 - ny * 0.83), 7) + 0.83 * pow(max(0, nx * 0.76 + ny * 0.65), 8);
      const across = u / w - 0.23 - phase * 0.62;
      const gleam =
        0.34 * Math.exp(-((u / w - 0.29) ** 2) * 24) + Math.exp(-across * across * 30) * sin(phase * Math.PI);
      const rim = Math.exp(-((d - 0.41) ** 2) / 0.14);
      const spec =
        35 * fresnel +
        rim * (39 + 138 * glint + gleam * 65) +
        (20 * glint + 11 * gleam) * slope * slope +
        Math.exp(-((d - 2.9) ** 2) / 2.3) * glint * 13;
      const light = 12 + 8 * (1 - v / 20) + gleam * 12 + spec;
      const brightness = 0.65 + 0.26 * edge - 0.14 * Math.exp(-((d - 1.6) ** 2) / 0.86);
      const a = (j * rw + i) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const m = p + channel,
          b = m + 4 * stride;
        const direct = lerp(lerp(sharp[m], sharp[m + 4], fx), lerp(sharp[b], sharp[b + 4], fx), fy);
        const diffuse = lerp(lerp(soft[m], soft[m + 4], fx), lerp(soft[b], soft[b + 4], fx), fy);
        output[a + channel] = light + brightness * lerp(diffuse, direct, 0.09 + 0.91 * edge);
      }
      output[a + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  if (lenses.size >= 7) lenses.delete(lenses.keys().next().value);
  lenses.set(key, sheet);
  return sheet;
}
