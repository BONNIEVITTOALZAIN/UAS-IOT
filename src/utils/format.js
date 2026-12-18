/**
 * format.js — FUNGSI BANTU untuk memformat angka, waktu, dan nama jalur.
 *
 * Semua fungsi di sini "murni": hanya menerima nilai lalu mengembalikan teks,
 * tanpa menyentuh tampilan. Jadi bisa dipakai di komponen mana saja.
 */

// Format angka gaya Indonesia (koma untuk desimal), mis. 12.5 → "12,5"
// digit = jumlah angka maksimal di belakang koma
export const angka = (n, digit = 1) =>
  Number(n).toLocaleString('id-ID', { maximumFractionDigits: digit });

// Tambah nol di depan agar selalu 2 digit, mis. 7 → "07"
export const duaDigit = n => String(n).padStart(2, '0');

// Ubah durasi (ms) menjadi "jam:menit:detik", mis. 3725000 → "01:02:05"
// Dipakai untuk "Waktu aktif" ESP32 (lama ESP32 menyala sejak dinyalakan).
export function durasi(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [h, m, s % 60].map(duaDigit).join(':');
}

// Ubah selisih waktu (ms) menjadi teks relatif, mis. 12000 → "12 detik lalu"
export function lalu(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return s + ' detik lalu';
  if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
  return Math.floor(s / 3600) + ' jam lalu';
}

// Kualitas sinyal WiFi dari nilai RSSI (dBm). Makin mendekati 0, makin kuat.
//   >= -60 dBm : kuat,  -61 s.d. -72 : sedang,  < -72 : lemah
export const kualitasSinyal = rssi => (rssi >= -60 ? 'kuat' : rssi >= -72 ? 'sedang' : 'lemah');

// Timestamp → "14.05" (jam & menit), untuk label sumbu grafik sensor cahaya
export const jamMenit = ts =>
  new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

// Timestamp → "18 Des 14.05.33", untuk tabel catatan kendaraan
export const tanggalWaktu = ts =>
  new Date(ts).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

// Pemetaan jalur:
//   jalur 0 = kanan (segmen 1, sensor IR 1)
//   jalur 1 = kiri  (segmen 2, sensor IR 2)
export const NAMA_JALUR = ['kanan', 'kiri'];

// Dari nomor segmen di Firebase (1 atau 2) ke nama jalur
export const namaJalurDariSegmen = seg => (seg === 1 ? 'kanan' : 'kiri');
