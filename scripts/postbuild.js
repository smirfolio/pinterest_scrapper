const fs = require('fs');
const path = require('path');

const distDir = path.resolve('dist');
const popupSrc = path.join(distDir, 'src', 'popup', 'index.html');
const popupDest = path.join(distDir, 'popup.html');
const manifestSrc = path.resolve('public/manifest.json');
const manifestDest = path.join(distDir, 'manifest.json');

if (fs.existsSync(popupSrc)) {
  fs.renameSync(popupSrc, popupDest);
  console.log('Moved popup.html to dist root');
}

if (fs.existsSync(manifestSrc)) {
  const manifest = JSON.parse(fs.readFileSync(manifestSrc, 'utf8'));
  fs.writeFileSync(manifestDest, JSON.stringify(manifest, null, 2));
  console.log('Updated manifest.json');
}