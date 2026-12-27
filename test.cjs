const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = require('node:url').pathToFileURL(process.cwd() + '/StoryComments.html').href;
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--disable-gpu', '--disable-dev-shm-usage'],
  });
  try {
    for (const phone of [false, true]) {
      const p = await browser.newPage({
        viewport: phone ? { width: 390, height: 844 } : { width: 1000, height: 910 },
        isMobile: phone,
        hasTouch: phone,
      });
      const errors = [];
      p.on('pageerror', (e) => {
        errors.push(e.message);
        console.error(e.message);
      });
      await p.goto(url);
      await p.evaluate(() => window.ready);
      assert(
        await p.evaluate(() => {
          const first = lensTexture(165, 71, 673, 0);
          const moving = lensTexture(165, 71, 673, 0.5);
          const different = lensTexture(210, 71, 673, 0);
          const px = first.getContext('2d').getImageData(0, 0, first.width, first.height).data;
          const shifted = moving.getContext('2d').getImageData(0, 0, first.width, first.height).data;
          let changed = 0,
            rendered = 0;
          for (let i = 0; i < px.length; i += 4) {
            if (px[i + 3]) rendered++;
            if (Math.abs(px[i] - shifted[i]) > 5) changed++;
          }
          return (
            changed > 500 &&
            rendered > 10000 &&
            first.width < different.width &&
            first === lensTexture(165, 71, 673, 0)
          );
        }),
      );
      assert(
        await p.evaluate(() => {
          const ending = scripted(13.45);
          return (
            images.sanfrancisco.naturalWidth === 736 &&
            images.sanfrancisco.naturalHeight === 981 &&
            scripted(10.47).draft === 'San Francisco!' &&
            ending.cards[0].body === 'San Francisco!' &&
            ending.rows[0].body === ending.cards[0].body &&
            ending.rows[3].body === 'Which city is this?' &&
            scripted(5.2).turn === 2
          );
        }),
      );
      // Verify the actual rendered chat list, including in the touch viewport.
      const checks = await p.evaluate(() => {
        const g = chatsLayer.getContext('2d'),
          d = chatsLayer.width / W;
        const pixel = (x, y) => g.getImageData(Math.floor(x * d), Math.floor(y * d), 1, 1).data[0];
        const dividerContrast = [1, 2, 3, 4, 5, 6].map((i) => {
          const y = 311 + 72 * i;
          return pixel(248, y - 0.5) - pixel(248, y - 3);
        });
        function hasBlue(x, y, w, h) {
          const a = g.getImageData(x * d, y * d, w * d, h * d).data;
          for (let k = 0; k < a.length; k += 4) if (a[k + 2] > 180 && a[k + 2] - a[k] > 115) return true;
          return false;
        }
        // Check the tint and presence of each pin.
        const pins = [347, 419].map((y) => {
          const px = g.getImageData(368 * d, (y + 4) * d, 20 * d, 20 * d).data;
          let gray = 0;
          for (let j = 0; j < px.length; j += 4)
            if (px[j] > 120 && px[j] === px[j + 1] && px[j] === px[j + 2]) gray++;
          return gray > 20 && !hasBlue(368, y + 4, 20, 20);
        });
        const rings = [347, 419, 491, 563].map((y) => hasBlue(37, y + 28, 8, 4));
        const gap = H - kbH - layout(scripted(9.2)).foot - 22;
        const ticks = [419, 563, 707].map((y) => hasBlue(332, y - 19, 25, 15));
        return { dividerContrast, pins, ticks, rings, gap };
      });
      assert(
        checks.dividerContrast.every((n) => n > 20),
        JSON.stringify(checks),
      );
      assert(
        checks.gap === 6 &&
          checks.rings.every(Boolean) &&
          checks.pins.every(Boolean) &&
          checks.ticks.every(Boolean),
        JSON.stringify(checks),
      );
      console.log(
        'PASS',
        phone ? 'mobile' : 'desktop',
        'six separators, four story rings, grey pins, blue checks, 6pt keyboard gap',
      );
      assert(
        await p.evaluate(() => JSON.stringify(scripted(0)) === JSON.stringify(scripted(lengthSec - 1 / 60))),
      );
      await p.locator('#mode').click();
      const pos = await p.evaluate(() => [ox, oy, uiScale, view.width / view.clientWidth]);
      const tap = async (x, y) => {
        const u = (pos[0] + x * pos[2]) / pos[3],
          v = (pos[1] + y * pos[2]) / pos[3];
        if (phone) await p.touchscreen.tap(u, v);
        else await p.mouse.click(u, v);
      };
      const wait = async (q) => p.waitForFunction(q, undefined, { timeout: 5500 });
      await wait(() => L.frame?.open === 1);
      await wait(() => L.frame.turn >= 1);
      await tap(262, 807);
      await wait(() => L.frame.sheet === 1);
      await tap(370, 581);
      await wait(() => demo.likes.size === 1);
      await tap(168, 808);
      await wait(() => L.frame.keyboard === 1);
      if (phone) {
        await tap(182, 140 + 590);
        await tap(241, 87 + 590);
        await wait(() => entry.value.length === 2);
      } else await p.keyboard.type('San Francisco!');
      const val = await p.evaluate(() => entry.value);
      await tap(365, 562);
      await wait(() => L.frame.keyboard === 0 && L.frame.total === 9);
      assert.equal(await p.evaluate(() => L.frame.rows[0].body), val);
      await tap(370, 372);
      await wait(() => L.frame.sheet === 0);
      assert.equal(await p.evaluate(() => L.frame.cards[0].body), val);
      await tap(133, 730);
      await wait(() => L.frame.sheet === 1);
      if (!phone) {
        await p.mouse.wheel(0, 200);
        await wait(() => L.frame.offset > 150);
        await p.mouse.wheel(0, -300);
        await wait(() => L.frame.offset === 0);
      }
      await tap(88, 535);
      await wait(() => entry.value.startsWith('@Anna') && L.frame.keyboard === 1);
      await p.keyboard.press('Escape');
      await wait(() => L.frame.keyboard === 0);
      await tap(370, 372);
      await wait(() => L.frame.sheet === 0);
      await tap(377, 93);
      await wait(() => L.frame.open === 0);
      await tap(120, 149);
      await wait(() => L.frame?.open === 1);
      assert.equal(await p.evaluate(() => L.frame.total), 9);
      await p.locator('#mode').click();
      assert.equal(await p.evaluate(() => live), false);
      assert.deepEqual(errors, []);
      console.log(
        'PASS',
        phone ? 'mobile' : 'desktop',
        'wheel / comments / like / input / post / reply / close and reopen / loop',
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
