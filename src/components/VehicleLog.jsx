/**
 * VehicleLog.jsx — DAFTAR KENDARAAN TERAKHIR (real-time dari ESP32).
 *
 * ESP32 mengirim array `log` berisi kendaraan terakhir yang terdeteksi:
 *   { s: nomor sensor (1 = kanan, 2 = kiri), t: waktu deteksi (ms sejak ESP32 menyala) }
 *
 * Berbeda dengan EventTable (yang membaca Firebase), daftar ini langsung dari MQTT,
 * jadi muncul seketika tanpa menunggu data tersimpan di database.
 *
 * Props:
 *   data : JSON terakhir dari ESP32, atau null
 */
import { lalu, NAMA_JALUR } from '../utils/format.js';
import './VehicleLog.css';

export default function VehicleLog({ data }) {
  // Kalau data belum ada, pakai array kosong (?. dan ?? mencegah error saat null)
  const log = data?.log ?? [];

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Kendaraan terakhir</h2>
        <span className="muted">Dari perangkat, real-time</span>
      </div>
      <ul className="log">
        {log.length === 0 ? (
          // Belum ada kendaraan → tampilkan petunjuk
          <li className="empty">Belum ada kendaraan yang lewat. Coba lewatkan tangan di depan sensor IR.</li>
        ) : (
          // Satu baris per kendaraan. `key` wajib ada di list React agar setiap baris
          // bisa dikenali saat daftar berubah.
          log.map((l, i) => (
            <li key={l.t + '-' + i}>
              {/* class c1 / c2 memberi warna label sesuai jalur */}
              <span className={'chip c' + l.s}>Jalur {NAMA_JALUR[l.s - 1]}</span>
              <span className="what">Lewat sensor IR {l.s}</span>
              <span className="ago">{lalu(data.now - l.t)}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
