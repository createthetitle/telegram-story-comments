let outer,
  uiScale,
  ox,
  oy,
  start = 0,
  previousFrame = '',
  live = false;
const movie = location.search.includes('render');
const button = document.querySelector('button');
function size() {
  previousFrame = '';
  let ratio = movie ? 1 : min(2.5, devicePixelRatio * 1.5),
    h = movie ? 960 : innerHeight,
    w = movie ? 960 : innerWidth;
  view.width = movie ? 3840 : round(w * ratio);
  view.height = movie ? 3840 : round(h * ratio);
  uiScale = movie ? 4 : min((view.height - (w / h < 0.8 ? 26 * ratio : 0)) / 960, view.width / 460);
  ox = (view.width - W * uiScale) / 2;
  oy = (view.height - (w / h < 0.8 && !movie ? 26 * ratio : 0) - H * uiScale) / 2;
  outer = layer(view.width, view.height, 1, () => {
    c.imageSmoothingQuality = 'high';
    const a = view.width,
      b = view.height;
    rect(0, 0, a, b, 0, linear(0, 0, a * 0.55, b, '#c7def2', '#d9e3f6', '#f7e3dd', '#f7d7be'));
    rect(0, 0, a, b, 0, radial(a * 0.84, b * 0.81, b * 0.67, '#ffb6859e', '#ffc4ac00'));
    rect(0, 0, a, b, 0, radial(a * 0.08, b * 0.11, b * 0.72, '#f4f9ffff', '#f8faff00'));
    c.translate(ox, oy);
    c.scale(uiScale, uiScale);
    for (let [dy, bl, col] of [
      [13, 28, '#24203555'],
      [4, 6, '#172e4344'],
    ]) {
      c.save();
      c.shadowColor = col;
      c.shadowBlur = bl * uiScale;
      c.shadowOffsetY = dy * uiScale;
      rect(-12, -12, W + 24, H + 24, 72, ink);
      c.restore();
    }
    c.drawImage(bezel, -22, -21, 446, 916);
  });
}
function stage(s) {
  const f = s.open;
  if (f < 1) c.drawImage(chatsLayer, 0, 0, W, H);
  if (f > 0) {
    fade(f, () => rect(0, 0, W, H, 0, '#000'));
    if (s.sheet) fade(s.sheet, () => c.drawImage(haze, 0, 0, W, H));
    storyFrame(s);
    if (s.sheet > 0) discussion(s);
  } else wander(120, 149, 29);
  status(white);
  island();
  rect(134, 859, 134, 5, 3, '#ffffffe6');
  if (s.tap) touch(...s.tap);
}
function pose(s) {
  const z = 1 + (s.zoom || 0) * clamp((view.width / view.height - 0.5) / 0.43),
    dx = -view.width * 0.5 * (z - 1),
    dy = -(oy + uiScale * 819) * (z - 1);
  return { z, dx, dy };
}
function paintState(s) {
  c = main;
  c.setTransform(1, 0, 0, 1, 0, 0);
  const { z, dx, dy } = pose(s);
  c.imageSmoothingQuality = 'low';
  c.drawImage(outer, dx, dy, view.width * z, view.height * z);
  c.setTransform(uiScale * z, 0, 0, uiScale * z, ox * z + dx, oy * z + dy);
  c.lineJoin = c.lineCap = 'round';
  clip(0, 0, W, H, 60, () => stage(s));
}
function loop(stamp) {
  if (!start) start = stamp;
  const state = live ? interactive(stamp) : scripted(((stamp - start) / 1000) % lengthSec);
  const k = JSON.stringify(state);
  if (k !== previousFrame) {
    paintState(state);
    previousFrame = k;
  }
  requestAnimationFrame(loop);
}
window.ready = (async () => {
  await document.fonts.load('445 17px Inter');
  await Promise.all(
    Object.entries(sources).map(async ([k, url]) => {
      let i = new Image();
      i.src = url;
      await i.decode();
      images[k] = i;
    }),
  );
  buildBezel();
  size();
  prepare();
  window.frame = renderAt;
  if (!movie) {
    addEventListener('resize', size);
    requestAnimationFrame(loop);
  } else button.hidden = true;
})();
let temporal;
function renderAt(t) {
  const s = scripted(t);
  const moving = [s.open, s.keyboard, s.sheet].some((p) => p > 0.001 && p < 0.999);
  if (movie && moving) {
    if (!temporal) temporal = layer(view.width, view.height, 1, () => {});
    const blend = temporal.getContext('2d');
    for (const [j, dt] of [-0.0026, -0.0013, 0, 0.0013, 0.0026].entries()) {
      paintState(scripted(t + dt));
      blend.globalAlpha = 1 / (j + 1);
      blend.drawImage(view, 0, 0);
    }
    main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(temporal, 0, 0);
  } else paintState(s);
}
