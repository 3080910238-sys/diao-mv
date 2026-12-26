import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
    fs: { strict: false },
  },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    // single-bundle canvas MV: all scenes are loaded together, so allow a larger chunk
    chunkSizeWarningLimit: 900,
  },
});
