/**
 * ConnectionBadge.jsx — BADGE STATUS KONEKSI di pojok kanan atas hero.
 *
 * Ada 4 kemungkinan status, diperiksa berurutan:
 *   abu-abu : belum tersambung ke broker MQTT
 *   merah   : broker tersambung, tapi ESP32 melaporkan dirinya offline
 *   kuning  : sudah lebih dari 5 detik tidak ada data dari ESP32
 *   hijau   : data dari ESP32 masuk normal
 *
 * Props:
 *   koneksi : { brokerOK, espOnline, lastMsg } dari useMqtt
 */
import { useNow } from '../../hooks/useNow.js';

// Menentukan teks & warna titik (class CSS: on / off / wait) dari kondisi koneksi
function statusKoneksi({ brokerOK, espOnline, lastMsg }, now) {
  if (!brokerOK) return { teks: 'Menghubungkan ke broker', kelas: '' };
  if (espOnline === false) return { teks: 'ESP32 tidak tersambung', kelas: 'off' };
  if (now - lastMsg > 5000) return { teks: 'Menunggu data dari ESP32', kelas: 'wait' };
  return { teks: 'Tersambung ke ESP32', kelas: 'on' };
}

export default function ConnectionBadge({ koneksi }) {
  // Diperiksa ulang tiap detik, supaya status berubah ke "Menunggu data"
  // walaupun tidak ada pesan baru yang masuk
  const now = useNow();
  const { teks, kelas } = statusKoneksi(koneksi, now);

  return (
    // aria-live: pembaca layar akan mengumumkan perubahan status
    <p className="conn" aria-live="polite">
      <span className={'dot ' + kelas} />
      <span>{teks}</span>
    </p>
  );
}
