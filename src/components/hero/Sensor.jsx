/**
 * Sensor.jsx — GAMBAR SENSOR IR di tepi jalan.
 *
 * Terdiri dari label ("IR 1"/"IR 2"), kotak sensor dengan lampu indikator,
 * dan sinar putus-putus ke arah jalan. Saat `kena` = true, class "hit"
 * ditambahkan sehingga indikator & sinarnya menyala merah (diatur di Hero.css).
 *
 * Props:
 *   nomor  : 1 (jalur kanan, di bawah jalan) atau 2 (jalur kiri, di atas jalan)
 *   kena   : true saat ada mobil yang sedang melewati sensor
 *   boxRef : fungsi ref dari Hero untuk mengukur posisi kotak sensor di layar
 */
export default function Sensor({ nomor, kena, boxRef }) {
  const tag = <span className="tag">IR {nomor}</span>;
  const box = (
    <span className="box" ref={boxRef}>
      <span className="ray" />
    </span>
  );

  return (
    <div className={'sensor ir' + nomor + (kena ? ' hit' : '')} aria-hidden="true">
      {/* IR 2 di atas: label lalu kotak; IR 1 di bawah: kotak lalu label */}
      {nomor === 2 ? <>{tag}{box}</> : <>{box}{tag}</>}
    </div>
  );
}
