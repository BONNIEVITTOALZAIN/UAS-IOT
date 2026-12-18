/**
 * Scenery.jsx — LATAR BELAKANG HERO: langit dan jalan.
 *
 * Berisi dua komponen:
 *   Sky  : langit siang & malam, bintang, bulan/matahari, siluet kota
 *   Road : trotoar, jalan dua lajur (marka, label jalur, panah arah), trotoar depan
 *
 * Keduanya statis (tidak menerima props). Perubahan siang/malam diatur oleh CSS
 * berdasarkan class "siang"/"malam" pada elemen hero induknya.
 */
import { useState } from 'react';

// Membuat posisi acak untuk sejumlah bintang.
// Sekitar 15% bintang dibuat sedikit lebih besar (3px) agar terlihat alami.
function buatBintang(jumlah) {
  return Array.from({ length: jumlah }, () => {
    const besar = Math.random() < 0.15;
    return {
      left: Math.random() * 100 + '%',
      top: Math.random() * 100 + '%',
      opacity: (0.3 + Math.random() * 0.6).toFixed(2),
      ...(besar && { width: 3, height: 3 }),
    };
  });
}

export function Sky() {
  // Posisi bintang dibuat SEKALI saat halaman dibuka (useState dengan fungsi awal),
  // supaya bintang tidak berpindah-pindah setiap kali halaman di-render ulang.
  const [bintang] = useState(() => buatBintang(46));

  return (
    <>
      {/* Dua lapis langit: siang muncul (opacity 1) saat class "siang" aktif */}
      <div className="sky sky-night" />
      <div className="sky sky-day" />
      <div className="stars">
        {bintang.map((style, i) => <i key={i} style={style} />)}
      </div>
      <div className="orb moon" />
      <div className="orb sun" />
      {/* Siluet kota: gedung jauh, jendela menyala (malam), pohon & rumah dekat.
          Bentuknya dari file SVG di src/assets yang dipakai sebagai mask di CSS. */}
      <div className="city city-far" />
      <div className="city city-win" />
      <div className="city city-near" />
    </>
  );
}

// Panah arah lalu lintas di permukaan jalan
const Panah = ({ kelas, left }) => (
  <svg className={'arrow ' + kelas} style={{ left }} viewBox="0 0 44 14">
    <path d="M0 5h30V0l14 7-14 7V9H0z" />
  </svg>
);

export function Road() {
  return (
    <>
      {/* trotoar belakang */}
      <div className="walk" />
      <div className="road" aria-hidden="true">
        {/* garis tepi atas, marka tengah putus-putus, garis tepi bawah */}
        <span className="edge t" />
        <span className="mid" />
        <span className="edge b" />
        {/* label jalur */}
        <span className="lane-tag lt-kiri"><i />Jalur kiri, segmen 2</span>
        <span className="lane-tag lt-kanan"><i />Jalur kanan, segmen 1</span>
        {/* lajur atas bergerak ke kiri (panah dibalik), lajur bawah ke kanan */}
        <Panah kelas="ar-atas" left="30%" />
        <Panah kelas="ar-atas" left="58%" />
        <Panah kelas="ar-bawah" left="36%" />
        <Panah kelas="ar-bawah" left="66%" />
      </div>
      {/* trotoar depan */}
      <div className="front" />
    </>
  );
}
