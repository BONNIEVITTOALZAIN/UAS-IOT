/**
 * Vms.jsx — PAPAN INFORMASI ELEKTRONIK (Variable Message Sign) di tepi jalan.
 *
 * Bergantian menampilkan 4 pesan setiap 4 detik:
 * total kendaraan → jalur kanan → jalur kiri → hemat energi → (ulang).
 * Di layar kecil (HP), papan ini disembunyikan lewat CSS.
 *
 * Props:
 *   data : JSON terakhir dari ESP32, atau null
 */
import { useEffect, useState } from 'react';

// Daftar pesan. Setiap item adalah fungsi yang menerima data dan
// mengembalikan [judul, nilai]. Dipakai fungsi agar nilainya selalu terbaru.
const PESAN = [
  d => ['KENDARAAN LEWAT', d ? String(d.total) : '0'],
  d => ['JALUR KANAN', d ? String(d.kanan) : '0'],
  d => ['JALUR KIRI', d ? String(d.kiri) : '0'],
  d => ['HEMAT ENERGI', d ? Math.round(d.hemat) + '%' : '-'],
];

export default function Vms({ data }) {
  // Pesan ke berapa yang sedang ditampilkan (0–3)
  const [indeks, setIndeks] = useState(0);

  // Ganti ke pesan berikutnya setiap 4 detik. % membuatnya kembali ke 0 setelah pesan terakhir.
  useEffect(() => {
    const id = setInterval(() => setIndeks(i => (i + 1) % PESAN.length), 4000);
    return () => clearInterval(id);
  }, []);

  const [label, nilai] = PESAN[indeks](data);

  return (
    <div className="vms" aria-hidden="true">
      <div className="vms-board">
        <span className="vms-l">{label}</span>
        <span className="vms-v">{nilai}</span>
      </div>
      <div className="vms-pole" />
    </div>
  );
}
