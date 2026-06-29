// Simple build that bundles each entry separately to avoid code-splitting issues
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Clean dist
const distDir = path.resolve('dist');
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir);

function buildContent() {
  const config = `
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      input: 'src/content/index.js',
      output: {
        entryFileNames: 'content.js',
        format: 'iife',
      },
    },
  },
});
`;
  fs.writeFileSync(path.resolve('vite.content.config.js'), config);
  console.log('Building content...');
  execSync('npx vite build --config vite.content.config.js', { stdio: 'inherit' });
  fs.unlinkSync(path.resolve('vite.content.config.js'));
  
  const contentPath = path.join(distDir, 'content.js');
  if (fs.existsSync(contentPath)) {
    let code = fs.readFileSync(contentPath, 'utf8');
    code = code.replace(/export\s+default\s+[^;]+;?\s*$/m, '');
    fs.writeFileSync(contentPath, code);
  }
}

function buildBackground() {
  const config = `
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      input: 'src/background/index.js',
      output: {
        entryFileNames: 'background.js',
        format: 'iife',
      },
    },
  },
});
`;
  fs.writeFileSync(path.resolve('vite.background.config.js'), config);
  console.log('Building background...');
  execSync('npx vite build --config vite.background.config.js', { stdio: 'inherit' });
  fs.unlinkSync(path.resolve('vite.background.config.js'));
  
  const bgPath = path.join(distDir, 'background.js');
  if (fs.existsSync(bgPath)) {
    let code = fs.readFileSync(bgPath, 'utf8');
    code = code.replace(/export\s+default\s+[^;]+;?\s*$/m, '');
    fs.writeFileSync(bgPath, code);
  }
}

function buildPopup() {
  const config = `
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: 'src/popup/index.html',
      output: { entryFileNames: 'popup.js' },
    },
  },
});
`;
  fs.writeFileSync(path.resolve('vite.popup.config.js'), config);
  console.log('Building popup...');
  execSync('npx vite build --config vite.popup.config.js', { stdio: 'inherit' });
  fs.unlinkSync(path.resolve('vite.popup.config.js'));
  
  const popupSrc = path.join(distDir, 'src', 'popup', 'index.html');
  const popupDest = path.join(distDir, 'popup.html');
  if (fs.existsSync(popupSrc)) {
    fs.renameSync(popupSrc, popupDest);
  }
  const srcInDist = path.join(distDir, 'src');
  if (fs.existsSync(srcInDist)) {
    fs.rmSync(srcInDist, { recursive: true, force: true });
  }
}

buildContent();
buildBackground();
buildPopup();

const manifestSrc = path.resolve('public/manifest.json');
const manifestDest = path.join(distDir, 'manifest.json');
if (fs.existsSync(manifestSrc)) {
  fs.copyFileSync(manifestSrc, manifestDest);
}

console.log('Build complete!');