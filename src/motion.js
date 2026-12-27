const lengthSec = 15.4;
const ramp = (t, a, b) => smooth((t - a) / (b - a));
const flow = (t, a, b) => {
  let x = clamp((t - a) / (b - a));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const slide = (t, d, l) => {
  const u = clamp((t - d) / l);
  return 1 - (1 + 6.6 * u) * Math.exp(-6.6 * u) * (1 - u * u);
};
const idOf = (v) => v.uid || v.key + '-' + v.body;
const answer = 'San Francisco!',
  times = [9.01, 9.1, 9.18, 9.28, 9.41, 9.49, 9.57, 9.66, 9.75, 9.83, 9.91, 9.99, 10.075, 10.31];
function scripted(t) {
  let f = enter(t, 0.98, 0.46) * (1 - flow(t, 14.44, 15.1)),
    q = slide(t, 5.98, 0.65) * (1 - flow(t, 12.27, 12.89)),
    ky = slide(t, 8.48, 0.5) * (1 - flow(t, 10.85, 11.31)),
    turn = flow(t, 2.68, 3.24) + flow(t, 4.23, 4.79),
    posted = t >= 10.87,
    idx = times.filter((a) => t >= a).length,
    recent = idx ? t - times[idx - 1] : 1,
    msg = mine(answer);
  const s = {
    open: f,
    preview: slide(t, 1.22, 0.52) * (1 - ramp(t, 14.41, 14.7)),
    progress: clamp((min(t, 5.98) - 0.98 + max(0, t - 12.41)) / 8.1),
    sheet: q,
    keyboard: ky,
    turn: posted ? 0 : turn,
    glow: Math.sin(Math.PI * ramp(t, 5.01, 5.95)),
    total: entries.length + Number(posted),
    added: posted,
    insert: slide(t, 10.87, 0.63),
    flash: 1 - ramp(t, 11.16, 12),
    cards: posted ? [msg, entries[0], entries[2]] : undefined,
    rows: posted ? [msg, ...entries] : entries,
    liked: t >= 7.49 ? [idOf(entries[2])] : [],
    pulse: entries[2],
    burst: clamp((t - 7.49) / 0.48),
    draft: posted ? '' : answer.slice(0, idx),
    cursor: !posted,
    upper: t < 9.1 || (t >= 9.35 && t < 9.49),
    keyPage: t > 10.15 ? 1 : 0,
    key: recent < 0.105 ? answer[idx - 1].replace(' ', 'space') : null,
    strength: 1 - ramp(recent, 0.057, 0.105),
    sending: ramp(t, 10.69, 10.82) * (1 - ramp(t, 10.82, 10.9)),
    zoom:
      0.63 * (flow(t, 1.91, 3.26) - flow(t, 5.67, 6.83)) +
      0.126 * (flow(t, 6.65, 7.53) - flow(t, 7.7, 8.94)) +
      0.022 * (flow(t, 8.4, 9.24) - flow(t, 11.67, 12.51)) +
      0.26 * (flow(t, 12.46, 13.4) - flow(t, 13.62, 14.45)),
  };
  for (let [event, x, y, size] of [
    [0.98, 120, 149, 0.64],
    [5.98, 262, 807, 0.55],
    [7.49, 370, 581, 0.4],
    [8.48, 176, 808, 0.46],
    [10.85, 365, typingY, 0.44],
    [12.27, 370, 372, 0.42],
    [14.44, 377, 93, 0.43],
  ]) {
    if (t - event >= -0.56 && t - event < 0.21) s.tap = [t - event, x, y, size];
  }
  if (f === 0) return { open: 0, zoom: 0, tap: s.tap };
  return s;
}
