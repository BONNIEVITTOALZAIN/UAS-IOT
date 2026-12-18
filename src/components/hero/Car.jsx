/**
 * Car.jsx — SATU MOBIL ANIMASI yang melintas di jalan.
 *
 * Alurnya:
 *   1. useTraffic menambah mobil ke daftar → komponen ini muncul.
 *   2. CSS (animasi ke-kanan / ke-kiri di Hero.css) menggerakkan mobil melintasi layar.
 *   3. Saat bagian depan mobil sampai di sensor, sensor dibuat berkedip (onSampaiSensor).
 *   4. Saat animasi selesai, mobil dihapus dari daftar (onSelesai).
 *
 * Arah gerak:
 *   jalur 0 = kanan (lajur bawah, bergerak ke kanan)
 *   jalur 1 = kiri  (lajur atas, bergerak ke kiri; gambar dibalik lewat CSS)
 *
 * Props:
 *   jalur             : 0 atau 1
 *   warna             : warna bodi mobil
 *   hitungWaktuSensor : fungsi dari Hero, menghitung kapan mobil sampai di sensor
 *   onSampaiSensor    : dipanggil saat mobil tepat di sensor
 *   onSelesai         : dipanggil saat mobil selesai melintas
 */
import { useLayoutEffect, useRef } from 'react';

export const DURASI_MOBIL = 2600; // ms, waktu mobil melintasi layar

// true kalau pengguna mengaktifkan "kurangi animasi" di pengaturan sistem operasinya.
// Dalam kondisi ini mobil tidak ditampilkan, hanya sensor yang berkedip.
const tanpaAnimasi = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Car({ jalur, warna, hitungWaktuSensor, onSampaiSensor, onSelesai }) {
  const ref = useRef(null); // elemen mobil, untuk mengukur lebarnya

  // useLayoutEffect dijalankan tepat setelah mobil masuk ke halaman,
  // sebelum browser menggambarnya, jadi lebar mobil sudah bisa diukur.
  useLayoutEffect(() => {
    if (tanpaAnimasi) {
      onSampaiSensor(jalur);
      onSelesai();
      return;
    }
    // Jadwalkan kedipan sensor tepat saat bagian depan mobil sampai di sensor
    const tHit = setTimeout(() => onSampaiSensor(jalur), hitungWaktuSensor(jalur, ref.current.offsetWidth));
    // Cadangan: hapus mobil setelah durasi + 1 detik, kalau event animationend tidak terpicu
    const tCadangan = setTimeout(onSelesai, DURASI_MOBIL + 1000);
    return () => {
      clearTimeout(tHit);
      clearTimeout(tCadangan);
    };
    // hanya sekali saat mobil muncul
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    // color = warna bodi; SVG di dalamnya memakai "currentColor" untuk mengikuti warna ini
    <div
      ref={ref}
      className={'car ' + (jalur === 0 ? 'di-kanan' : 'di-kiri')}
      style={{ color: warna, animationDuration: DURASI_MOBIL + 'ms' }}
      onAnimationEnd={onSelesai}
    >
      <SedanSvg />
    </div>
  );
}

// Roda: ban, velg dengan jari-jari, dan tutup tengah
// cx = posisi horizontal pusat roda di dalam gambar mobil
function Roda({ cx }) {
  // 5 jari-jari velg, masing-masing diputar 72° (360° / 5)
  const jari = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${cx} 35.5)`}>
      <circle r="8" fill="#14151C" />
      <circle r="5.6" fill="#B9BEC9" />
      <circle r="4.4" fill="#4A4F5E" />
      {jari.map(sudut => (
        <rect key={sudut} x="-0.9" y="-4.4" width="1.8" height="4.4" rx=".9" fill="#C9CED8" transform={`rotate(${sudut})`} />
      ))}
      <circle r="1.5" fill="#E1E4EA" />
    </g>
  );
}

// Gambar sedan modern menghadap ke kanan, dalam kotak 200 × 44.
// Mobilnya sendiri berada di x = 8 sampai 116. Sisa ruang di kanan dipakai sorot lampu depan.
// Bumper depan di x = 116 (58% dari lebar) dipakai Hero untuk menghitung waktu sensor.
// Bagian yang memakai fill="#000" / "#fff" dengan opacity rendah berfungsi sebagai
// bayangan / kilau, jadi cocok untuk warna bodi apa pun.
function SedanSvg() {
  return (
    <svg viewBox="0 0 200 44" aria-hidden="true">
      {/* sorot lampu depan (hanya malam) */}
      <polygon className="beam" points="115,24.5 200,9 200,43" fill="url(#beamGrad)" />

      {/* bayangan di aspal */}
      <ellipse cx="62" cy="42.6" rx="57" ry="2.2" fill="#000" opacity=".28" />

      {/* bodi */}
      <path
        fill="currentColor"
        d="M8 30 Q7 22 14 20.5 L28 19 Q35 10.5 45 8.4 Q53 6.8 62 6.8 L72 6.8 Q80 7.2 86 11
           L95 18 L108 20 Q115 21.5 116 26 L116 31 Q116 34.5 112.5 34.5 L104 34.5
           A11 11 0 0 0 82 34.5 L41 34.5 A11 11 0 0 0 19 34.5 L11.5 34.5 Q8 34.5 8 31 Z"
      />

      {/* bagian bawah lebih gelap (side skirt) & garis karakter */}
      <path d="M41 30.5 L82 30.5 L82 34.5 L41 34.5 Z M11 30.5 L19.5 30.5 L19 34.5 L11.5 34.5 Q8.2 34.4 8.1 31.5 Z M103.5 30.5 L116 30.5 Q116 34.5 112.5 34.5 L104 34.5 Z" fill="#000" opacity=".2" />
      <path d="M13 24.2 L111 24.2" stroke="#fff" strokeOpacity=".28" strokeWidth=".9" />
      <path d="M46 8.2 Q54 7.1 62 7.1 L72 7.1 Q79 7.4 84 10.2" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth=".8" />

      {/* kaca */}
      <path className="win" d="M33.5 18.6 Q38.5 11.2 46.5 9.6 L57 9.2 L57 18.6 Z" />
      <path className="win" d="M60.5 9.2 L71.5 9.2 Q78.5 9.6 83.5 12.8 L90.5 18.6 L60.5 18.6 Z" />
      <path d="M64 18.6 L70.5 9.2 L74 9.4 L67.5 18.6 Z M39 18.6 L45 10.6 L47 10.2 L41 18.6 Z" fill="#fff" opacity=".16" />

      {/* garis pintu & gagang */}
      <path d="M33.5 19 L33.5 30.5 M58.8 19 L58.8 30.5 M90.5 19 Q88.5 25 89.5 30.5" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth=".8" />
      <rect x="48" y="21.4" width="5.5" height="1.5" rx=".75" fill="#000" opacity=".3" />
      <rect x="77" y="21.4" width="5.5" height="1.5" rx=".75" fill="#000" opacity=".3" />

      {/* spion */}
      <path d="M85.5 17.8 L86.5 15.2 Q87 14.3 88.2 14.3 L91 14.3 Q92 14.3 92 15.4 L92 17.2 Q92 17.8 91.2 17.8 Z" fill="currentColor" />
      <path d="M85.5 17.8 L86.5 15.2 Q87 14.3 88.2 14.3 L91 14.3 Q92 14.3 92 15.4 L92 17.2 Q92 17.8 91.2 17.8 Z" fill="#000" opacity=".22" />

      {/* lampu depan, gril, lampu belakang */}
      <path d="M107.5 22.2 L113.6 23.2 Q115.6 24 115.4 25.8 L108.6 25.4 Q107.2 25.2 107.5 22.2 Z" fill="#FFF3C4" />
      <rect x="108" y="28.2" width="7.6" height="1.6" rx=".8" fill="#000" opacity=".35" />
      <path d="M8.2 22.6 L12.5 21.8 L12.5 26.2 L8 26.6 Q7.7 24.4 8.2 22.6 Z" fill="#E0403A" />

      <Roda cx={30} />
      <Roda cx={93} />
    </svg>
  );
}

// Gradien sorot lampu mobil (terang di dekat lampu, memudar ke depan).
// Ditaruh sekali di Hero dan dirujuk semua mobil lewat url(#beamGrad).
export function CarDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="beamGrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#FFF3C4" stopOpacity=".7" />
          <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
