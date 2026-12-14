import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { localApiPlugin } from './server/localApiPlugin';

export default defineConfig(({ command, mode }) => {
  if (command === 'serve' && !process.env.VITEST) {
    const keys = ['PISTON_URL', 'JUDGE0_URL', 'JUDGE0_API_KEY'];
    const env = loadEnv(mode, __dirname, keys);
    for (const key of keys) {
      if (env[key]) process.env[key] ??= env[key];
    }
  }
  const define: Record<string, string> = {};
  if (command === 'build') {
    const env = loadEnv(mode, __dirname, 'VITE_');
    const url = (env.VITE_SUPABASE_URL?.trim() || 'https://olkkygwcpxtzkjvqnwdr.supabase.co').replace(/\/+$/, '');
    const key = env.VITE_SUPABASE_ANON_KEY?.trim() || env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
    if (url !== 'https://olkkygwcpxtzkjvqnwdr.supabase.co') {
      throw new Error('VITE_SUPABASE_URL must be https://olkkygwcpxtzkjvqnwdr.supabase.co for Hack-The-Code. Check the Vercel project.');
    }
    if (!key) {
      throw new Error('Missing VITE_SUPABASE_ANON_KEY. Set the Hack-The-Code public key in Vercel for this deployment environment and redeploy.');
    }
    let valid = /^sb_publishable_[a-zA-Z0-9_-]+$/.test(key);
    if (key.split('.').length === 3) {
      try {
        const payload = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString());
        valid = payload.role === 'anon' && payload.ref === 'olkkygwcpxtzkjvqnwdr';
      } catch { valid = false; }
    }
    if (!valid) throw new Error('Invalid VITE_SUPABASE_ANON_KEY. Use the Hack-The-Code anon or publishable key only. Never enter a secret key.');
    define['import.meta.env.VITE_SUPABASE_URL'] = JSON.stringify(url);
    define['import.meta.env.VITE_SUPABASE_ANON_KEY'] = JSON.stringify(key);
    define['import.meta.env.VITE_USE_LOCAL_BACKEND'] = JSON.stringify('false');
    console.info('[Hack-The-Code] Supabase production build: olkkygwcpxtzkjvqnwdr (local API disabled)');
  }
  return {
    define,
    plugins: [
      react(),
      // Local dev API middleware runs ONLY in dev server, never bundled into dist/
      command === 'serve' && !process.env.VITEST ? localApiPlugin(path.resolve(__dirname)) : null,
    ].filter(Boolean),
    server: process.env.VITEST ? {} : { fs: { deny: ["**/.env", "**/.env.*", "**/*.{crt,pem}", "**/.git/**", "**/.local-dev-db.json", "**/supabase/**", "**/server/**", "**/scripts/**", "**/*.zip"] } },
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
  };
});
