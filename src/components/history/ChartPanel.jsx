/**
 * ChartPanel.jsx — KARTU PEMBUNGKUS GRAFIK.
 *
 * Komponen kecil yang bisa dipakai ulang agar ketiga grafik punya tampilan seragam:
 * judul, keterangan, area grafik, dan pesan "Belum ada data" saat datanya kosong.
 *
 * Props:
 *   judul       : judul kartu
 *   keterangan  : teks kecil di bawah judul
 *   kosong      : true → tampilkan pesanKosong di atas grafik
 *   pesanKosong : teks saat data kosong
 *   className   : class tambahan (mis. "wide")
 *   children    : isi kartu, yaitu komponen grafiknya (<Bar> atau <Line>)
 */
export default function ChartPanel({ judul, keterangan, kosong, pesanKosong, className = '', children }) {
  return (
    <div className={('panel ' + className).trim()}>
      <h3>{judul}</h3>
      <p className="cap">{keterangan}</p>
      <div className="chart-box">
        {/* && = hanya ditampilkan kalau `kosong` bernilai true */}
        {kosong && <p className="nodata">{pesanKosong}</p>}
        {children}
      </div>
    </div>
  );
}
