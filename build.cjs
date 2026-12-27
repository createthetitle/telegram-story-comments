const fs = require('fs');
const read = (f) => fs.readFileSync(f, 'utf8');
let files = {};
for (let f of fs.readdirSync('assets')) {
  const [n, ext] = f.split('.');
  if (ext === 'txt') continue;
  files[n] =
    'data:' +
    (ext === 'woff2' ? 'font/woff2' : 'image/' + (ext === 'svg' ? 'svg+xml' : ext === 'jpg' ? 'jpeg' : ext)) +
    ';base64,' +
    fs.readFileSync('assets/' + f).toString('base64');
}
let code = ['draw', 'ui', 'optics', 'story', 'sheet', 'motion', 'player', 'live']
  .map((n) => read('src/' + n + '.js'))
  .join('\n');
let font = files.inter;
delete files.inter;
fs.writeFileSync(
  'StoryComments.html',
  ('<!-- ' + read('assets/inter-license.txt').replaceAll('--', '—') + ' -->\n' + read('src/index.html'))
    .replace('@FONT@', () => font)
    .replace('@IMAGES@', () => JSON.stringify(files))
    .replace('@CODE@', () => code),
);
