/**
 * StatusStrip.jsx — KARTU RINGKASAN KONDISI SEKARANG (tepat di bawah hero).
 *
 * Menampilkan 5 kotak dari data real-time ESP32 (lewat MQTT):
 *   1. Total kendaraan lewat + jumlah dalam 1 menit terakhir
 *   2. Jumlah kendaraan jalur kanan (sensor IR 1)
 *   3. Jumlah kendaraan jalur kiri  (sensor IR 2)
 *   4. Status keempat lampu (mati / redup / terang)
 *   5. Persentase hemat energi + bar meter
 *
 * Props:
 *   data : JSON terakhir dari ESP32, atau null kalau belum ada data
 */
import { angka } from '../utils/format.js';
import { statusLampu, LABEL_LAMPU, KET_LAMPU } from '../utils/lampu.js';
import './StatusStrip.css';

export default function StatusStrip({ data }) {
  const lampu = statusLampu(data);

  // Hitung kendaraan dalam 1 menit terakhir dari log ESP32.
  // data.now dan l.t sama-sama waktu internal ESP32 (ms sejak menyala),
  // jadi selisihnya = berapa lama yang lalu kendaraan itu lewat.
  const perMenit = data ? data.log.filter(l => data.now - l.t < 60000).length : 0;
  const hemat = data ? data.hemat : 0;

  // Pola "data ? nilai : cadangan" dipakai di bawah supaya tampilan tetap aman
  // sebelum data pertama dari ESP32 datang.
  return (
    <section className="strip" aria-label="Kondisi sekarang">
      {/* 1. Total kendaraan */}
      <div className="st">
        <span className="st-k">Kendaraan lewat</span>
        <b className="st-big">{data ? data.total : 0}</b>
        <span className="st-s">{perMenit} dalam 1 menit terakhir</span>
      </div>

      {/* 2. Jalur kanan */}
      <div className="st">
        <span className="st-k"><i className="lane-dot kanan" />Jalur kanan</span>
        <b className="st-num">{data ? data.kanan : 0}</b>
        <span className="st-s">Segmen 1, sensor IR 1</span>
      </div>

      {/* 3. Jalur kiri */}
      <div className="st">
        <span className="st-k"><i className="lane-dot kiri" />Jalur kiri</span>
        <b className="st-num">{data ? data.kiri : 0}</b>
        <span className="st-s">Segmen 2, sensor IR 2</span>
      </div>

      {/* 4. Status lampu. Atribut data-s dipakai CSS untuk mengganti warna bohlam. */}
      <div className="st">
        <span className="st-k">Keempat lampu</span>
        <div className="st-row">
          <span className="bulb" data-s={lampu} />
          <b className="st-mid">{data ? LABEL_LAMPU[lampu] : '-'}</b>
        </div>
        <span className="st-s">{data ? KET_LAMPU[lampu] : 'Menunggu data'}</span>
      </div>

      {/* 5. Hemat energi. Lebar bar dibatasi 0–100% agar tidak keluar kotak. */}
      <div className="st">
        <span className="st-k">Hemat energi</span>
        <div className="st-row"><b className="st-mid">{angka(hemat)}%</b></div>
        <span className="meter" aria-hidden="true">
          <i style={{ width: Math.max(0, Math.min(100, hemat)) + '%' }} />
        </span>
      </div>
    </section>
  );
}
