import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O build (dist/) é servido pelo Express em http://localhost:3000/react/
export default defineConfig({
  base: '/react/',
  plugins: [react()],
  server: {
    port: 5173,
    // no modo dev (npm run dev), as chamadas à API vão para o backend
    proxy: { '/api': 'http://localhost:3000' }
  }
});
