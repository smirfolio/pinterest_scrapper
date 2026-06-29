import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const isPopupBuild = process.env.BUILD_TARGET === 'popup';
  const isContentBuild = process.env.BUILD_TARGET === 'content';
  const isBackgroundBuild = process.env.BUILD_TARGET === 'background';

  return {
    plugins: [react(), viteSingleFile()],
    build: {
      outDir: 'dist',
      emptyOutDir: !isPopupBuild, // Don't empty dist during partial builds
      assetsInlineLimit: 100000000,
      rollupOptions: {
        input: isPopupBuild ? 'src/popup/index.html' :
               isContentBuild ? 'src/content/index.jsx' :
               isBackgroundBuild ? 'src/background/index.js' :
               {
                 popup: 'src/popup/index.html',
                 content: 'src/content/index.jsx',
                 background: 'src/background/index.js',
               },
        output: {
          entryFileNames: '[name].js',
        },
      },
    },
  };
});
