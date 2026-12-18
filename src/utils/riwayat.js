/**
 * riwayat.js — PENGOLAHAN DATA RIWAYAT dari Firebase.
 *
 * Mengubah daftar catatan kendaraan mentah ([{ ts, seg }, ...]) menjadi:
 *   - jumlah kendaraan per jam hari ini (untuk grafik batang per jam)
 *   - jumlah kendaraan per hari selama 7 hari (untuk grafik batang per hari)
 *   - angka ringkasan: hari ini, 7 hari, rata-rata, jam tersibuk
 *
 * seg 1 = jalur kanan, seg 2 = jalur kiri
 */
import { duaDigit } from './format.js';

// Satu hari dalam milidetik (24 × 60 × 60 × 1000 = 86.400.000)
export const HARI = 864e5;

// Waktu jam 00.00 hari ini (dalam ms), sebagai batas awal "hari ini"
const awalHari = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
};

// Menjumlahkan semua angka dalam array, mis. [1, 2, 3] → 6
const jumlah = arr => arr.reduce((a, b) => a + b, 0);

export function olahRiwayat(events) {
  // Hanya ambil catatan kendaraan yang jalurnya valid (1 atau 2)
  const kend = events.filter(e => e.seg === 1 || e.seg === 2);
  const today = awalHari();

  // ----- Per jam, hari ini -----
  // Siapkan 24 "kotak" (jam 00 s.d. 23) berisi 0 untuk tiap jalur,
  // lalu tambahkan 1 ke kotak jam yang sesuai untuk setiap kendaraan hari ini.
  const jamKanan = Array(24).fill(0);
  const jamKiri = Array(24).fill(0);
  kend.filter(e => e.ts >= today).forEach(e => {
    const h = new Date(e.ts).getHours();
    if (e.seg === 1) jamKanan[h]++;
    else jamKiri[h]++;
  });
  // Total kedua jalur per jam
  const jam = jamKanan.map((v, i) => v + jamKiri[i]);

  // ----- Per hari, 7 hari terakhir (6 hari lalu s.d. hari ini) -----
  const labelHari = [], hariKanan = [], hariKiri = [];
  for (let i = 6; i >= 0; i--) {
    const a = today - i * HARI, b = a + HARI; // rentang waktu satu hari: [a, b)
    labelHari.push(new Date(a).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }));
    const hariItu = kend.filter(e => e.ts >= a && e.ts < b);
    hariKanan.push(hariItu.filter(e => e.seg === 1).length);
    hariKiri.push(hariItu.filter(e => e.seg === 2).length);
  }

  // Jumlah terbanyak dalam satu jam hari ini (untuk mencari jam tersibuk)
  const maks = Math.max(...jam);

  return {
    // Data grafik per jam. adaData = false → tampilkan pesan "Belum ada data"
    perJam: { labels: jam.map((_, i) => duaDigit(i)), kanan: jamKanan, kiri: jamKiri, adaData: maks > 0 },
    // Data grafik per hari
    perHari: { labels: labelHari, kanan: hariKanan, kiri: hariKiri, adaData: kend.length > 0 },
    // Angka ringkasan
    hariIni: { total: jumlah(jam), kanan: jumlah(jamKanan), kiri: jumlah(jamKiri) },
    seminggu: kend.length,
    rataRata: kend.length / 7,
    // Jam dengan kendaraan terbanyak hari ini (null kalau belum ada kendaraan)
    jamSibuk: maks > 0 ? { jam: jam.indexOf(maks), jumlah: maks } : null,
  };
}
