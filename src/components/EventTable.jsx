/**
 * EventTable.jsx — TABEL CATATAN KENDARAAN dari Firebase.
 *
 * Menampilkan 15 deteksi kendaraan terbaru yang tersimpan di Firebase,
 * lengkap dengan tanggal, jam, dan jalurnya.
 *
 * Props:
 *   events : array catatan kendaraan [{ ts, seg }, ...] dari useFirebaseHistory
 */
import { useMemo } from 'react';
import { tanggalWaktu, namaJalurDariSegmen } from '../utils/format.js';
import './EventTable.css';

// Jumlah baris yang ditampilkan
const JUMLAH = 15;

export default function EventTable({ events }) {
  // Urutkan dari yang terbaru, lalu ambil 15 teratas.
  // [...events] menyalin array dulu agar data aslinya tidak ikut berubah urutan.
  // useMemo = hasil hanya dihitung ulang kalau `events` berubah (lebih hemat).
  const terbaru = useMemo(
    () => [...events].sort((a, b) => b.ts - a.ts).slice(0, JUMLAH),
    [events]
  );

  return (
    <section className="sec">
      <div className="sec-head">
        <div>
          <h2>Catatan kendaraan</h2>
          <p className="sec-desc">{JUMLAH} deteksi terakhir yang tersimpan di Firebase.</p>
        </div>
      </div>
      <div className="panel">
        <table>
          <thead>
            <tr><th>Waktu</th><th>Jalur</th></tr>
          </thead>
          <tbody>
            {terbaru.length === 0 ? (
              // Belum ada data → satu baris pesan kosong yang melebar 2 kolom
              <tr><td colSpan={2} className="empty">Belum ada catatan.</td></tr>
            ) : (
              terbaru.map((e, i) => (
                <tr key={e.ts + '-' + i}>
                  <td>{tanggalWaktu(e.ts)}</td>
                  <td><span className={'chip c' + e.seg}>Jalur {namaJalurDariSegmen(e.seg)}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
