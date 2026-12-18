/**
 * useNow.js — HOOK JAM.
 *
 * Mengembalikan waktu sekarang (dalam milidetik) yang diperbarui setiap `interval` ms.
 * Dipakai untuk teks yang harus terus berubah walau tidak ada data baru,
 * misalnya "Data terakhir: 5 detik lalu" → "6 detik lalu" → ...
 *
 * Komponen yang memakai hook ini akan di-render ulang setiap detik.
 */
import { useEffect, useState } from 'react';

export function useNow(interval = 1000) {
  // State berisi waktu sekarang. Setiap state berubah, komponen di-render ulang.
  const [now, setNow] = useState(() => Date.now());

  // useEffect dijalankan setelah komponen tampil: pasang timer yang memperbarui waktu.
  // Fungsi yang di-return (clearInterval) dijalankan saat komponen hilang,
  // supaya timer tidak terus berjalan di belakang layar.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);

  return now;
}
