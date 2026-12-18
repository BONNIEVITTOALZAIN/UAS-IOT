/**
 * useFirebaseHistory.js — HOOK RIWAYAT dari Firebase Realtime Database.
 *
 * ESP32 menyimpan dua jenis data ke Firebase:
 *   - <PATH>/events   : satu catatan setiap kendaraan lewat  → { ts: waktu, seg: 1|2 }
 *   - <PATH>/snapshot : kondisi tiap 5 menit                  → { ts: waktu, ldr: nilai }
 *
 * Hook ini "mendengarkan" kedua data tersebut secara real-time (onValue),
 * jadi setiap ada data baru di Firebase, grafik & tabel di web ikut berubah otomatis.
 *
 * Nilai yang dikembalikan:
 *   status    : { teks, jenis } untuk label status koneksi Firebase
 *   events    : catatan kendaraan 7 hari terakhir
 *   snapshots : nilai sensor cahaya 24 jam terakhir (urut dari yang terlama)
 */
import { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, query, orderByChild, startAt, onValue } from 'firebase/database';
import { FIREBASE_DB_URL, FIREBASE_PATH } from '../config.js';
import { HARI } from '../utils/riwayat.js';

// Kalau URL di .env masih contoh (berisi "NAMA-PROJECT"), Firebase tidak dihubungi.
const URL_BELUM_DIISI = FIREBASE_DB_URL.includes('NAMA-PROJECT');

// Koneksi database dibuat SEKALI saja lalu dipakai ulang.
// (Firebase akan error kalau initializeApp dipanggil dua kali.)
let db = null;
function getDb() {
  if (!db) db = getDatabase(initializeApp({ databaseURL: FIREBASE_DB_URL.replace(/\/+$/, '') }));
  return db;
}

// Mengubah hasil Firebase (snapshot) menjadi array biasa.
// Data tanpa waktu (ts) dilewati karena tidak bisa ditampilkan di grafik.
function ambilData(snap) {
  const hasil = [];
  snap.forEach(c => {
    const v = c.val();
    if (v && v.ts) hasil.push(v);
  });
  return hasil;
}

export function useFirebaseHistory() {
  // Status awal: peringatan kalau URL belum diisi, atau "Menghubungkan..."
  const [status, setStatus] = useState(() =>
    URL_BELUM_DIISI
      ? { teks: 'Isi VITE_FIREBASE_DB_URL di file .env', jenis: 'err' }
      : { teks: 'Menghubungkan ke Firebase', jenis: '' }
  );
  const [events, setEvents] = useState([]);
  const [snapshots, setSnapshots] = useState([]);

  // Pasang "pendengar" Firebase sekali saat halaman dibuka.
  useEffect(() => {
    if (URL_BELUM_DIISI) return;
    const db = getDb();
    const gagal = err => setStatus({ teks: 'Gagal membaca Firebase: ' + err.message, jenis: 'err' });

    // Query: ambil data yang diurutkan berdasarkan ts dan dimulai dari waktu tertentu
    //   events   → mulai 7 hari yang lalu
    //   snapshot → mulai 24 jam yang lalu
    const qEvent = query(ref(db, FIREBASE_PATH + '/events'), orderByChild('ts'), startAt(Date.now() - 7 * HARI));
    const qSnap = query(ref(db, FIREBASE_PATH + '/snapshot'), orderByChild('ts'), startAt(Date.now() - HARI));

    // onValue dipanggil sekali di awal, lalu setiap kali datanya berubah.
    // Masing-masing onValue mengembalikan fungsi untuk berhenti mendengarkan.
    const berhenti = [
      // ".info/connected" adalah lokasi khusus Firebase: true kalau tersambung
      onValue(ref(db, '.info/connected'), s =>
        setStatus(s.val()
          ? { teks: 'Firebase tersambung', jenis: 'ok' }
          : { teks: 'Firebase tidak tersambung', jenis: 'err' })),
      onValue(qEvent, snap => setEvents(ambilData(snap)), gagal),
      onValue(qSnap, snap => setSnapshots(ambilData(snap).sort((a, b) => a.ts - b.ts)), gagal),
    ];

    // Saat halaman ditutup, hentikan semua pendengar.
    return () => berhenti.forEach(stop => stop());
  }, []);

  return { status, events, snapshots };
}
