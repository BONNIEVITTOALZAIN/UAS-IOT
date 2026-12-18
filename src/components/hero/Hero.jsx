/**
 * Hero.jsx — ILUSTRASI JALAN di bagian atas halaman.
 *
 * Ilustrasi ini mengikuti kondisi alat yang sebenarnya:
 *   - Langit siang/malam mengikuti sensor cahaya (data.malam)
 *   - Keempat lampu jalan mati/redup/terang mengikuti data.lampu
 *   - Mobil muncul setiap ESP32 mendeteksi kendaraan baru
 *   - Sensor IR berkedip saat mobil melewatinya
 *   - Papan VMS bergantian menampilkan angka
 *
 * Susunan lapisan (dari belakang ke depan): langit → kota → jalan → lampu & sensor → mobil.
 *
 * Props:
 *   data      : JSON terakhir dari ESP32, atau null
 *   koneksi   : { brokerOK, espOnline, lastMsg } untuk badge status koneksi
 *   cars      : daftar mobil yang sedang melintas [{ id, jalur, warna }]
 *   onCarDone : dipanggil dengan id mobil setelah mobil selesai melintas
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Sky, Road } from './Scenery.jsx';
import StreetLamp from './StreetLamp.jsx';
import Sensor from './Sensor.jsx';
import Vms from './Vms.jsx';
import Car, { CarDefs, DURASI_MOBIL } from './Car.jsx';
import ConnectionBadge from './ConnectionBadge.jsx';
import { statusLampu } from '../../utils/lampu.js';
import './Hero.css';

// Nomor keempat tiang lampu (dipakai untuk class l1–l4 yang mengatur posisinya)
const LAMPU = [1, 2, 3, 4];

/**
 * Hook kecil: membuat sensor IR "menyala" sebentar (0,9 detik) saat dilewati mobil.
 * Mengembalikan [kena, kedip]:
 *   kena  : [true/false untuk sensor jalur 0, true/false untuk sensor jalur 1]
 *   kedip : fungsi kedip(jalur) untuk menyalakan sensor jalur tersebut
 */
function useKedipSensor() {
  const [kena, setKena] = useState([false, false]);
  const timer = useRef([]); // timer pemadam untuk tiap sensor

  // Saat komponen hilang, batalkan semua timer yang masih berjalan
  useEffect(() => () => timer.current.forEach(clearTimeout), []);

  const kedip = useCallback(jalur => {
    // Ubah nilai sensor `jalur` saja, sensor lain tidak diubah
    const ubah = nilai => setKena(k => k.map((v, i) => (i === jalur ? nilai : v)));
    ubah(true);
    // Kalau sensor sudah menyala karena mobil sebelumnya, mulai ulang hitungan 0,9 detiknya
    clearTimeout(timer.current[jalur]);
    timer.current[jalur] = setTimeout(() => ubah(false), 900);
  }, []);

  return [kena, kedip];
}

export default function Hero({ data, koneksi, cars, onCarDone }) {
  // Sebelum ada data, tampilkan suasana malam dengan lampu mati
  const malam = data ? data.malam : true;
  const lampu = statusLampu(data);
  const [kena, kedipSensor] = useKedipSensor();

  // Ref ke elemen HTML, untuk mengukur posisi di layar
  const trafficRef = useRef(null);        // area tempat mobil bergerak
  const sensorBox = useRef([null, null]); // kotak sensor IR 1 (jalur 0) & IR 2 (jalur 1)

  /**
   * Menghitung KAPAN (ms sejak mobil muncul) bagian depan mobil tepat berada di sensor,
   * supaya kedipan sensor pas dengan posisi mobil di layar.
   *
   * Mobil bergerak dengan kecepatan tetap sejauh `jarak` piksel dalam DURASI_MOBIL ms
   * (dari -220px sampai 105% lebar layar, lihat animasi ke-kanan / ke-kiri di Hero.css).
   * Jadi: waktu = (jarak dari titik awal ke sensor) / jarak total × durasi.
   *
   * Bagian depan mobil (bumper) ada di 58% lebar gambar mobil (x = 116 dari 200).
   * Mobil jalur kiri gambarnya dibalik, jadi bumpernya di 42% dari kiri.
   */
  const hitungWaktuSensor = useCallback((jalur, lebarMobil) => {
    const traffic = trafficRef.current;
    const box = sensorBox.current[jalur];
    if (!traffic || !box) return 0;

    const W = traffic.clientWidth;      // lebar area jalan
    const jarak = W * 1.05 + 220;       // total jarak tempuh mobil (px)
    const b = box.getBoundingClientRect();
    const xs = b.left + b.width / 2 - traffic.getBoundingClientRect().left; // posisi x sensor
    const t = jalur === 0
      ? (xs - 0.58 * lebarMobil + 220) / jarak * DURASI_MOBIL       // lajur bawah, ke kanan
      : (W * 1.05 - xs + 0.42 * lebarMobil) / jarak * DURASI_MOBIL; // lajur atas, ke kiri
    // Batasi agar tetap di antara 0 dan durasi animasi
    return Math.max(0, Math.min(DURASI_MOBIL, t));
  }, []);

  return (
    // class "malam" / "siang" mengganti seluruh warna ilustrasi lewat CSS
    <header className={'hero ' + (malam ? 'malam' : 'siang')}>
      <CarDefs />
      <Sky />

      {/* Judul dan badge status koneksi */}
      <div className="hero-top">
        <div>
          <h1>Smart Street Lighting</h1>
          <p className="lead">
            Lampu jalan yang meredup saat jalan sepi dan menyala terang ketika ada kendaraan di jalur mana pun.
          </p>
        </div>
        <ConnectionBadge koneksi={koneksi} />
      </div>

      <Road />

      {/* Sensor IR 2 (jalur kiri, di trotoar atas), 4 lampu jalan, lalu sensor IR 1 (jalur kanan, bawah).
          boxRef menyimpan elemen kotak sensor agar posisinya bisa diukur. */}
      <Sensor nomor={2} kena={kena[1]} boxRef={el => { sensorBox.current[1] = el; }} />
      {LAMPU.map(n => <StreetLamp key={n} nomor={n} status={lampu} />)}
      <Sensor nomor={1} kena={kena[0]} boxRef={el => { sensorBox.current[0] = el; }} />

      <Vms data={data} />

      {/* Lapisan mobil: satu <Car> untuk setiap mobil yang sedang melintas */}
      <div className="traffic" ref={trafficRef}>
        {cars.map(c => (
          <Car
            key={c.id}
            jalur={c.jalur}
            warna={c.warna}
            hitungWaktuSensor={hitungWaktuSensor}
            onSampaiSensor={kedipSensor}
            onSelesai={() => onCarDone(c.id)}
          />
        ))}
      </div>
    </header>
  );
}
