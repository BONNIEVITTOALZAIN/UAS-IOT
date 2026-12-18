/**
 * StreetLamp.jsx — SATU TIANG LAMPU JALAN.
 *
 * Bagian-bagiannya:
 *   .cone : sorot cahaya berbentuk kerucut dari lampu ke jalan
 *   .pool : genangan cahaya berbentuk elips di permukaan jalan
 *   svg   : tiang, kepala lampu, lensa (.lens), dan pendar cahaya (.halo)
 *
 * Kondisinya diatur lewat atribut data-s ("mati" / "redup" / "terang").
 * Hero.css membaca atribut ini untuk mengatur seberapa terang cahayanya.
 *
 * Props:
 *   nomor  : 1–4, menentukan posisi tiang (class l1–l4)
 *   status : 'mati' | 'redup' | 'terang'
 */
export default function StreetLamp({ nomor, status }) {
  return (
    <div className={'lamp l' + nomor} data-s={status} aria-hidden="true">
      <span className="cone" />
      <span className="pool" />
      {/* currentColor = warna tiang mengikuti CSS (berubah saat siang/malam) */}
      <svg viewBox="0 0 100 240" aria-hidden="true">
        {/* alas tiang */}
        <rect x="15" y="226" width="14" height="14" rx="2" fill="currentColor" />
        {/* batang tiang yang melengkung ke kanan */}
        <path d="M22 232 V44 Q22 18 48 18 H70" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        {/* pendar cahaya, hanya terlihat saat terang */}
        <circle className="halo" cx="80" cy="25" r="17" />
        {/* kepala lampu */}
        <rect x="62" y="11" width="36" height="12" rx="6" fill="currentColor" />
        {/* lensa lampu, warnanya berubah sesuai kondisi */}
        <ellipse className="lens" cx="80" cy="24" rx="13" ry="4.5" />
      </svg>
    </div>
  );
}
