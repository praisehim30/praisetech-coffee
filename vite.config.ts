import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE_PATH is "/" for Cloudflare Pages / Netlify (site at the root of a
// free *.pages.dev / *.netlify.app address). The GitHub Pages workflow sets it
// to "/praisetech-coffee/" because project sites live in a sub-folder.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/',
});
