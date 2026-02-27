import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    open: true
  },

  test: {
    environment: 'jsdom',

    typecheck: {
      enabled: true
    },

    globals: true,
    watch: false
  }
});
