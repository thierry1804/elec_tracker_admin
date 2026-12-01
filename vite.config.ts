import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En dev, /__api est proxifié vers l'API locale (même origine, donc cookie de session).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/__api': {
        target: process.env.VITE_DEV_API_TARGET ?? 'http://127.0.0.1:8000',
        rewrite: (path) => path.replace(/^\/__api/, ''),
      },
    },
  },
});
