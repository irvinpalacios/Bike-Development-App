import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy all /api requests to the Express backend during development.
// In production, a reverse proxy (nginx, etc.) would handle this.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
