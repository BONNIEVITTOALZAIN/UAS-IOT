/**
 * useTraffic.js — HOOK DAFTAR MOBIL yang sedang melintas di hero.
 *
 * Setiap mobil disimpan sebagai objek { id, jalur, warna }.
 *   addCar(jalur) : menambah mobil baru dengan warna acak (dipanggil saat ESP32 mendeteksi kendaraan)
 *   removeCar(id) : menghapus mobil setelah animasinya selesai
 *
 * React akan otomatis menggambar <Car> untuk setiap mobil di dalam daftar.
 */
import { useCallback, useRef, useState } from 'react';

// Pilihan warna bodi mobil
const WARNA_MOBIL = ['#E4572E', '#3A7BD5', '#F2C14E', '#E9ECEF', '#2BB673', '#8E5CD9'];

export function useTraffic() {
  const [cars, setCars] = useState([]);
  // Penghitung id unik. Pakai ref karena perubahannya tidak perlu memicu render.
  const nextId = useRef(0);

  const addCar = useCallback(jalur => {
    const warna = WARNA_MOBIL[Math.floor(Math.random() * WARNA_MOBIL.length)];
    const id = nextId.current++;
    // Buat array baru (bukan mengubah yang lama) agar React tahu datanya berubah
    setCars(list => [...list, { id, jalur, warna }]);
  }, []);

  const removeCar = useCallback(id => {
    setCars(list => list.filter(c => c.id !== id));
  }, []);

  return { cars, addCar, removeCar };
}
