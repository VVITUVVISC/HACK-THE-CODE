import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { localApiPlugin } from './server/localApiPlugin';

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    // Local dev API middleware runs ONLY in dev server, never bundled into dist/
    command === 'serve' ? localApiPlugin(path.resolve(__dirname)) : null,
  ].filter(Boolean),
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion', 'gsap', 'lenis'],
          three: ['three'],
          editor: ['@monaco-editor/react'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
}));
