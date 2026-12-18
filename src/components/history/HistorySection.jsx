/**
 * HistorySection.jsx — BAGIAN RIWAYAT: angka ringkasan + 3 grafik dari Firebase.
 *
 * Isi:
 *   - Label status koneksi Firebase (hijau = tersambung, merah = gagal)
 *   - 4 angka: kendaraan hari ini, 7 hari, rata-rata per hari, jam tersibuk
 *   - Grafik batang kendaraan per jam (hari ini), dipisah per jalur
 *   - Grafik batang kendaraan per hari (7 hari), dipisah per jalur
 *   - Grafik garis nilai sensor cahaya (24 jam)
 *
 * Props:
 *   status    : { teks, jenis } status koneksi Firebase
 *   events    : catatan kendaraan 7 hari terakhir
 *   snapshots : nilai sensor cahaya 24 jam terakhir
 */
import { useMemo } from 'react';
import { Bar, Line } from 'react-chartjs-2'; // pembungkus Chart.js untuk React
import { opsiBatang, dataBatang, opsiGaris, dataGaris } from './chartSetup.js';
import ChartPanel from './ChartPanel.jsx';
import { olahRiwayat } from '../../utils/riwayat.js';
import { angka, duaDigit, jamMenit } from '../../utils/format.js';
import './History.css';

export default function HistorySection({ status, events, snapshots }) {
  // Olah data mentah menjadi angka & data grafik.
  // useMemo: perhitungan hanya diulang kalau data dari Firebase berubah,
  // bukan setiap kali halaman di-render ulang.
  const r = useMemo(() => olahRiwayat(events), [events]);
  const chartJam = useMemo(() => dataBatang(r.perJam), [r]);
  const chartHari = useMemo(() => dataBatang(r.perHari), [r]);
  const chartLdr = useMemo(
    // label sumbu X = jam:menit, nilai sumbu Y = nilai LDR
    () => dataGaris(snapshots.map(s => jamMenit(s.ts)), snapshots.map(s => s.ldr)),
    [snapshots]
  );

  return (
    <section className="sec">
      {/* Judul bagian + label status Firebase. class "ok"/"err" mengatur warnanya. */}
      <div className="sec-head">
        <div>
          <h2>Riwayat</h2>
          <p className="sec-desc">Tersimpan di Firebase dan diperbarui otomatis setiap ada kendaraan yang lewat.</p>
        </div>
        <span className={('fb ' + status.jenis).trim()}>{status.teks}</span>
      </div>

      {/* Empat angka ringkasan */}
      <div className="stats">
        <div className="stat">
          <b>{r.hariIni.total}</b>
          <span>kendaraan hari ini</span>
          <span className="split">kanan {r.hariIni.kanan}, kiri {r.hariIni.kiri}</span>
        </div>
        <div className="stat"><b>{r.seminggu}</b><span>kendaraan dalam 7 hari</span></div>
        <div className="stat"><b>{angka(r.rataRata)}</b><span>rata-rata per hari</span></div>
        <div className="stat">
          {/* Jam tersibuk ditampilkan sebagai "14.00"; "-" kalau belum ada kendaraan */}
          <b>{r.jamSibuk ? duaDigit(r.jamSibuk.jam) + '.00' : '-'}</b>
          <span>
            {r.jamSibuk ? `jam tersibuk hari ini, ${r.jamSibuk.jumlah} kendaraan` : 'jam tersibuk hari ini'}
          </span>
        </div>
      </div>

      {/* Dua grafik batang berdampingan */}
      <div className="charts">
        <ChartPanel
          judul="Kendaraan per jam, hari ini"
          keterangan="Dipisah per jalur. Arahkan kursor atau ketuk batang untuk melihat jumlahnya."
          kosong={!r.perJam.adaData}
          pesanKosong="Belum ada data hari ini"
        >
          <Bar data={chartJam} options={opsiBatang} aria-label="Grafik kendaraan per jam hari ini" />
        </ChartPanel>

        <ChartPanel
          judul="Kendaraan per hari, 7 hari terakhir"
          keterangan="Dipisah per jalur, termasuk hari ini."
          kosong={!r.perHari.adaData}
          pesanKosong="Belum ada data 7 hari terakhir"
        >
          <Bar data={chartHari} options={opsiBatang} aria-label="Grafik kendaraan per hari" />
        </ChartPanel>
      </div>

      {/* Grafik garis sensor cahaya selebar penuh */}
      <ChartPanel
        className="wide"
        judul="Sensor cahaya, 24 jam terakhir"
        keterangan="Makin tinggi nilainya, makin gelap. Di atas 2.600 lampu masuk mode malam."
        kosong={snapshots.length === 0}
        pesanKosong="Belum ada data 24 jam terakhir"
      >
        <Line data={chartLdr} options={opsiGaris} aria-label="Grafik nilai sensor cahaya 24 jam" />
      </ChartPanel>
    </section>
  );
}
