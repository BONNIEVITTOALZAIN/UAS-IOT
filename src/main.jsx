/**
 * main.jsx — TITIK AWAL aplikasi.
 *
 * File ini yang pertama dijalankan browser (dipanggil dari <script> di index.html).
 * Tugasnya hanya satu: "menempelkan" komponen <App /> ke elemen <div id="root">
 * yang ada di index.html. Setelah itu, seluruh tampilan diatur oleh React.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// CSS global dimuat paling awal, supaya CSS milik komponen (yang dimuat setelahnya)
// bisa menimpa aturan dasar bila perlu.
import './styles/base.css';   // warna, font, aturan dasar
import './styles/layout.css'; // tata letak bagian bawah (section, panel, footer)
import App from './App.jsx';

// createRoot = membuat "akar" React di elemen #root, lalu render() menggambar <App />.
// <StrictMode> hanya aktif saat pengembangan (npm run dev): React sengaja menjalankan
// beberapa kode dua kali untuk membantu menemukan bug. Tidak berpengaruh di hasil build.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
