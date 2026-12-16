import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // En desarrollo, /api va al servidor PHP local (php -S 127.0.0.1:8000 -t public)
      proxy: {
        '/api': 'http://127.0.0.1:8000',
      },
    },
    preview: {
      proxy: {
        '/api': 'http://127.0.0.1:8000',
      },
    },
  };
});
