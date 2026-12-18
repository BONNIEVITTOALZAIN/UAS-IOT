// Konfigurasi Vite (alat untuk menjalankan & mem-build proyek).
// Plugin react() membuat Vite bisa memahami file .jsx dan memuat ulang otomatis saat kode diubah.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
