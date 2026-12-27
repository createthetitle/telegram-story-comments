const sheetY = 338,
  step = 76,
  draftY = 808,
  typingY = H - kbH - 22 - 6, // 6 pt between the field and the software keyboard
  reclaimed = typingY - (draftY - kbH);
function layout(s) {
  const top = lerp(H, sheetY - (138 - reclaimed) * s.keyboard, s.sheet),
    foot = lerp(draftY, typingY, s.keyboard) + (1 - s.sheet) * (H - sheetY);
  return { top, foot, first: top + 63, end: foot - 33 };
}
function like(x, y, active, p) {
  const scale = 1 + 0.39 * sin(Math.PI * p);
  at(x, y, 0, scale, () => icon('heart', 0, 0, 0.76, active ? red : dim, active ? 0 : 1.9));
  if (active && p > 0 && p < 1)
    for (let j = 0; j < 7; j++) {
      let a = (j * TAU) / 7,
        u = 10 + 16 * ease(p);
      fade(1 - p, () => dot(x + u * cos(a), y + u * sin(a), 2.2 * (1 - p) + 0.4, j % 2 ? '#ff8b89' : red));
    }
}
function discussion(s) {
  let { top, first, end, foot } = layout(s);
  let q = s.sheet,
    ky = s.keyboard;
  // Layered rim and softly tinted upper edge on the floating sheet.
  c.save();
  c.shadowColor = '#08050985';
  c.shadowBlur = 14 * c.getTransform().a;
  rect(0, top, W, H - top + 55, 28, '#19191c');
  c.restore();
  clip(0, top, W, H - top + 55, 28, () => {
    rect(0, top, W, 190, 0, linear(0, top, 0, top + 190, '#353131', '#222124', '#19191c'));
    rect(176, top + 7, 50, 4, 2, '#ffffff40');
    frost(15, top + 17, 34, 34, 17, '#ffffff10');
    icon('sort', 32, top + 34, 0.88, s.newest ? blue : '#fafafa', 2);
    if (s.newest) txt('Recent', 55, top + 38, 12, 550, blue, 'left');
    frost(353, top + 17, 34, 34, 17, '#ffffff10');
    icon('close', 370, top + 34, 0.73, white, 2.4);
    txt('Comments', 189, top + 40, 17.4, 635, white);
    rect(242, top + 24, 24, 20, 10, '#ffffff1d');
    txt(String(s.total), 254, top + 38.5, 12.7, 575, '#e1e1e3');
    line(0, first - 0.5, W, first - 0.5, '#ffffff1a', 0.6);
    const dy = s.offset || 0;
    clip(0, first, W, end - first, 0, () => {
      let rows = s.rows || entries;
      const insert = s.insert || 0;
      rows.forEach((v, j) => {
        let y = first + step * j - dy + (s.added ? -step * (1 - insert) : 0);
        if (y + step <= first || y >= end) return;
        const fresh = s.added && j === 0;
        fade(fresh ? insert : 1, () =>
          at(0, y, 0, 1, () => {
            if (fresh) {
              if (insert < 1) c.filter = 'blur(' + 3 * (1 - insert) * c.getTransform().a + 'px)';
              rect(0, 0, W, step, 0, 'rgba(44,150,255,' + 0.15 * (s.flash || 0) + ')');
            }
            avatar(v.key, 35, 34, 19);
            const nw = txt(v.name, 66, 23, 14.4, 630, white, 'left', -0.018, 150);
            txt(v.time, 74 + nw, 23, 12.6, 430, dim, 'left', -0.015);
            txt(ellipsize(v.body, 280, 15.2, 420), 66, 44, 15.2, 420, white, 'left', -0.02);
            txt('Reply', 66, 63, 12.5, 560, dim, 'left', -0.015);
            let lit = s.liked?.includes(idOf(v));
            like(370, 28, lit, s.pulse === v ? s.burst : 0);
            if (v.likes || lit) txt(v.likes + Number(lit), 370, 52, 12.3, 510, lit ? red : dim);
            line(66, step - 0.25, 402, step - 0.25, '#ffffff16', 0.6);
          }),
        );
      });
    });
    if ((s.rows || entries).length * step > end - first + dy)
      rect(0, end - 10, W, 10, 0, linear(0, end - 10, 0, end, '#19191c00', '#19191caa'));
    rect(0, end, W, 100, 0, '#202023');
    line(0, end, 402, end, '#ffffff20', 0.55);
    avatar('alice', 34, foot, 18);
    const focus = s.draft || s.keyboard > 0.3;
    frost(63, foot - 22, 324, 44, 22, '#363639');
    let val = s.draft || '',
      visible = val;
    while (measure(visible, 15.8, 422) > 244) visible = Array.from(visible).slice(1).join('');
    let tw = txt(
      visible || 'Add a comment…',
      79,
      foot + 5.6,
      15.8,
      422,
      visible ? white : '#a7a7ac',
      'left',
      -0.019,
      248,
    );
    if (ky > 0.4 && s.cursor !== false) rect(79 + (val ? tw + 1 : 0), foot - 10, 1.8, 21, 1, blue);
    if (focus) {
      fade(val ? 1 : 0.45, () =>
        at(365, foot, 0, 1 - 0.16 * (s.sending || 0), () => {
          dot(0, 0, 17, blue);
          icon('send', 0, 0, 0.97, white, 2.4);
        }),
      );
    } else {
      dot(363, foot, 10, dim, 1.65);
      dot(360, foot - 2, 1.25, dim);
      dot(366, foot - 2, 1.25, dim);
      at(363, foot, 0, 1, () => path('M-4 2Q0 8 4 2', dim, 1.5));
    }
    if (ky > 0.001 && s.virtual !== false) keyboard(H - kbH * ky, s.keyPage || 0, s.upper, s.key, s.strength);
  });
  rect(0.4, top + 0.4, W - 0.8, H - top + 60, 28, linear(0, top, 0, top + 64, '#ffffff45', '#ffffff00'), 0.8);
}
