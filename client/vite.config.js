import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    extensions: ['.jsx', '.js', '.json'],
    alias: {
      '@':            path.resolve(__dirname, 'src'),
      '@components':  path.resolve(__dirname, 'src/components'),
      '@features':    path.resolve(__dirname, 'src/features'),
      '@hooks':       path.resolve(__dirname, 'src/hooks'),
      '@services':    path.resolve(__dirname, 'src/services'),
      '@utils':       path.resolve(__dirname, 'src/utils'),
      '@context':     path.resolve(__dirname, 'src/context'),
      '@assets':      path.resolve(__dirname, 'src/assets'),
      '@pages':       path.resolve(__dirname, 'src/pages'),
      '@styles':      path.resolve(__dirname, 'src/styles'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir:    'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'vendor';
          if (id.includes('node_modules/react-router')) return 'router';
          if (id.includes('node_modules/@tanstack')) return 'query';
        },
      },
    },
  },
});
