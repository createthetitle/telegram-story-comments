const { chromium } = require('playwright');
const { spawn } = require('child_process');
const { once } = require('events');
const fps = 60;
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined,
    args: ['--disable-gpu', '--disable-dev-shm-usage'],
  });
  let proc;
  try {
    async function worker(slot) {
      const tab = await browser.newPage();
      tab.on('pageerror', console.error);
      await tab.goto(require('url').pathToFileURL(process.cwd() + '/StoryComments.html').href + '?render');
      const count = await tab.evaluate(async (fps) => {
        await window.ready;
        let key = '';
        window.renderFrame = (i) => {
          let t = i / fps,
            s = scripted(t),
            next = JSON.stringify(s);
          if (next === key) return null;
          key = next;
          frame(t);
          return view.toDataURL('image/jpeg', 0.972).split(',')[1];
        };
        return Math.round(fps * lengthSec);
      }, fps);
      const bounds = [0, 350, 640, count],
        start = Date.now();
      let previous;
      for (let i = bounds[slot]; i < bounds[slot + 1]; i++) {
        if (fs.existsSync(framePath(i))) {
          previous = framePath(i);
          continue;
        }
        const raw = await tab.evaluate((i) => renderFrame(i), i),
          name = framePath(i);
        if (raw) {
          fs.writeFileSync(name + '.tmp', Buffer.from(raw, 'base64'));
          fs.renameSync(name + '.tmp', name);
          previous = name;
        } else fs.linkSync(previous, name);
        if (i % 60 === 0) console.log(slot, i, Math.round((Date.now() - start) / 1000));
      }
      await tab.close();
    }
    const fs = require('fs'),
      path = require('path'),
      tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'story-'));
    const framePath = (n) => path.join(tmp, String(n).padStart(5, '0') + '.jpg');
    const timeline = fs.readFileSync('src/motion.js', 'utf8');
    const count = Math.round(fps * Number(timeline.match(/const lengthSec\s*=\s*([0-9.]+)/)[1]));
    async function stable(slot) {
      for (let n = 0; n < 4; n++) {
        try {
          await worker(slot);
          return;
        } catch (error) {
          if (n === 3) throw error;
          console.warn('Resuming partial frame range', slot, error.message);
        }
      }
    }
    const workers = Promise.all([0, 1, 2].map(stable));
    let failure;
    workers.catch((e) => (failure = e));
    proc = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-threads',
        '2',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-an',
        '-filter_threads',
        '2',
        '-vf',
        'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-c:v',
        'libx264',
        '-threads',
        '4',
        '-preset',
        'veryfast',
        '-crf',
        '16',
        '-g',
        '60',
        '-movflags',
        '+faststart',
        process.argv[2] || 'StoryComments.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    );
    const exit = once(proc, 'exit');
    for (let i = 0; i < count; i++) {
      while (!fs.existsSync(framePath(i))) {
        if (failure) throw failure;
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      if (!proc.stdin.write(fs.readFileSync(framePath(i)))) await once(proc.stdin, 'drain');
      if (i % 60 === 0) console.log('Encoding', i);
    }
    await workers;
    fs.rmSync(tmp, { recursive: true });
    proc.stdin.end();
    const [status] = await exit;
    if (status) throw Error('Encoder exit code ' + status);
    console.log('Done', count);
  } finally {
    await browser.close();
    if (proc && !proc.killed && proc.exitCode === null) proc.kill();
  }
})();
