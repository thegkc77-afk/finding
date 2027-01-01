import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Flat output: every asset lands at the repo root, so GitHub Pages serves the
// whole site from one folder with no path juggling.
export default defineConfig({
    base: './',
    plugins: [react()],
    build: {
        assetsDir: '.',
        assetsInlineLimit: 0,
        rollupOptions: {
            output: {
                entryFileNames: 'app.js',
                chunkFileNames: '[name].js',
                assetFileNames: '[name][extname]',
            },
        },
    },
});
