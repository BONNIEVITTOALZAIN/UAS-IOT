/**
 * lampu.js — LOGIKA STATUS LAMPU JALAN.
 *
 * Lampu punya 3 kondisi:
 *   - mati   : siang hari (sensor cahaya LDR mendeteksi terang)
 *   - redup  : malam hari dan jalan sepi → hemat energi
 *   - terang : malam hari dan ada kendaraan lewat
 */

// Teks yang ditampilkan untuk setiap kondisi
export const LABEL_LAMPU = { mati: 'Mati', redup: 'Redup', terang: 'Terang' };

// Keterangan singkat untuk setiap kondisi
export const KET_LAMPU = {
  mati: 'Siang, semua lampu dimatikan',
  redup: 'Malam, jalan sedang sepi',
  terang: 'Ada kendaraan yang lewat',
};

// Menentukan kondisi lampu dari data ESP32.
// Keempat lampu selalu dalam kondisi yang sama.
//   - belum ada data atau siang → 'mati'
//   - malam → pakai nilai data.lampu dari ESP32; kalau nilainya tidak dikenal, anggap 'redup'
export function statusLampu(data) {
  if (!data || !data.malam) return 'mati';
  return LABEL_LAMPU[data.lampu] ? data.lampu : 'redup';
}
