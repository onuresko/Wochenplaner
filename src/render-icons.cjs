const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const output = name => path.resolve(__dirname, '..', name);

async function render() {
  const app = fs.readFileSync(path.join(__dirname, 'app-icon.svg'), 'utf8');
  for (const size of [180, 192, 512, 1024]) {
    const file = size === 180 ? 'apple-touch-icon.png' : 'icon-' + size + '.png';
    // Für runde Masken bleibt das Motiv im mittleren Kreis mit 80 % Durchmesser.
    const svg = size === 1024 ? app.replace('<g id="calendar">', '<g id="calendar" transform="translate(5.12 5.12) scale(.92)">') : app;
    await sharp(Buffer.from(svg)).resize(size).removeAlpha().png({compressionLevel:9}).toFile(output(file));
  }
  await sharp(path.join(__dirname, 'tab-icon.svg'), {density:576}).resize(32).png().toFile(output('favicon-32.png'));
}

render().catch(error => { console.error(error); process.exitCode = 1; });
