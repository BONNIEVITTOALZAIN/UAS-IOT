/**
 * config.js — PENGATURAN KONEKSI.
 *
 * Semua alamat (broker MQTT, topik, Firebase) disimpan di file .env, bukan ditulis
 * langsung di kode. Keuntungannya: kalau alamat berubah, cukup ubah .env tanpa
 * menyentuh kode. File lain cukup mengimpor konstanta dari sini.
 *
 * Catatan: Vite hanya membaca variabel .env yang namanya diawali "VITE_".
 */

// import.meta.env = objek berisi semua variabel dari file .env (disediakan oleh Vite).
const env = import.meta.env;

// Mengambil satu variabel dari .env. Kalau kosong / belum diisi, aplikasi langsung
// berhenti dengan pesan yang jelas, supaya kesalahan konfigurasi cepat ketahuan.
function wajib(nama) {
  const nilai = env[nama];
  if (!nilai) throw new Error(`${nama} belum diisi di file .env (lihat .env.example)`);
  return nilai;
}

// Broker MQTT (lewat WebSocket, karena browser tidak bisa memakai MQTT TCP biasa)
export const MQTT_BROKER = wajib('VITE_MQTT_BROKER');

// Topik dasar MQTT. HARUS sama dengan TOPIK_DASAR di ESP32.
// Dari topik ini dibentuk: <topik>/status, <topik>/online, <topik>/cmd
export const TOPIK = wajib('VITE_MQTT_TOPIK');

// URL Realtime Database Firebase (sama dengan FIREBASE_URL di ESP32)
export const FIREBASE_DB_URL = wajib('VITE_FIREBASE_DB_URL');

// Folder data di Firebase (sama dengan TOPIK_DASAR di ESP32)
export const FIREBASE_PATH = wajib('VITE_FIREBASE_PATH');
