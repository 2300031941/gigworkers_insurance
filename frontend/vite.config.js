import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: [
      'gigworkers-insurance-modelminds-f.onrender.com',
      'gigworkers-insurance-modelminds.onrender.com',
      'gigworkers_insurance_modelminds.onrender.com'
    ],
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:8081',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
