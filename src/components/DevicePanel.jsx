/**
 * DevicePanel.jsx — PANEL INFO PERANGKAT ESP32 + TOMBOL RESET.
 *
 * Menampilkan:
 *   - Sensor cahaya : nilai LDR (0–4095) dan keterangan gelap/terang
 *   - Sinyal WiFi   : RSSI dalam dBm dan kualitasnya
 *   - Waktu aktif   : lama ESP32 menyala (dari data.now)
 *   - Data terakhir : berapa detik lalu data terakhir diterima web
 *
 * Tombol "Reset hitungan" mengirim perintah ke ESP32 lewat MQTT (lihat useMqtt → reset).
 *
 * Props:
 *   data     : JSON terakhir dari ESP32, atau null
 *   brokerOK : apakah web tersambung ke broker MQTT
 *   lastMsg  : waktu (ms) data terakhir diterima
 *   onReset  : fungsi untuk mengirim perintah reset
 */
import { useNow } from '../hooks/useNow.js';
import { durasi, lalu, kualitasSinyal } from '../utils/format.js';
import './DevicePanel.css';

export default function DevicePanel({ data, brokerOK, lastMsg, onReset }) {
  // Waktu sekarang yang diperbarui tiap detik, supaya "x detik lalu" terus berjalan
  const now = useNow();

  // Dijalankan saat tombol reset diklik
  function handleReset() {
    // Perintah hanya bisa dikirim kalau sudah tersambung ke broker
    if (!brokerOK) {
      alert('Belum tersambung ke broker. Coba lagi sebentar.');
      return;
    }
    // Minta konfirmasi dulu agar tidak terhapus karena salah klik
    if (!confirm('Reset hitungan kendaraan di ESP32? Riwayat di Firebase tetap tersimpan.')) return;
    onReset();
  }

  return (
    <div className="panel">
      <h2>Perangkat</h2>
      {/* <dl> = daftar "judul : nilai". <dt> judul, <dd> nilai */}
      <dl className="spec">
        <dt>Sensor cahaya</dt>
        <dd>{data ? <>{data.ldr}<small>{data.malam ? 'gelap' : 'terang'}</small></> : '-'}</dd>

        <dt>Sinyal WiFi</dt>
        <dd>{data?.rssi !== undefined ? <>{data.rssi} dBm<small>{kualitasSinyal(data.rssi)}</small></> : '-'}</dd>

        <dt>Waktu aktif</dt>
        <dd>{durasi(data ? data.now : 0)}</dd>

        <dt>Data terakhir</dt>
        <dd>{lastMsg ? lalu(now - lastMsg) : '-'}</dd>
      </dl>
      <button className="btn" type="button" onClick={handleReset}>Reset hitungan</button>
      <p className="note">Hanya hitungan di ESP32 yang direset. Riwayat di Firebase tetap tersimpan.</p>
    </div>
  );
}
