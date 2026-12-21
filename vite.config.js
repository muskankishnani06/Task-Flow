import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // The API runs on port 5000 by default. If that port is taken, point the
  // dev proxy somewhere else with VITE_API_PROXY_TARGET (in client/.env or
  // as a shell variable) and set PORT to the same value in server/.env.
  const apiTarget =
    process.env.VITE_API_PROXY_TARGET ||
    env.VITE_API_PROXY_TARGET ||
    'http://localhost:5000';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        // The browser calls /api on the Vite origin, so the auth cookie stays
        // first-party during local development.
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
