/**
 * App.jsx — KOMPONEN UTAMA yang menyusun seluruh halaman.
 *
 * Alur data aplikasi:
 *
 *   ESP32 ──MQTT──► useMqtt()            ──► data real-time (lampu, hitungan, sensor)
 *   ESP32 ──HTTP──► Firebase ──► useFirebaseHistory() ──► riwayat (grafik & tabel)
 *
 * App mengambil data dari kedua sumber itu lewat "hook", lalu membagikannya
 * ke komponen-komponen tampilan lewat props (atribut seperti data={data}).
 * App sendiri tidak menggambar detail apa pun, hanya menyusun urutan bagiannya.
 */
import Hero from './components/hero/Hero.jsx';
import { useTraffic } from './components/hero/useTraffic.js';
import StatusStrip from './components/StatusStrip.jsx';
import VehicleLog from './components/VehicleLog.jsx';
import DevicePanel from './components/DevicePanel.jsx';
import HistorySection from './components/history/HistorySection.jsx';
import EventTable from './components/EventTable.jsx';
import Footer from './components/Footer.jsx';
import { useMqtt } from './hooks/useMqtt.js';
import { useFirebaseHistory } from './hooks/useFirebaseHistory.js';

export default function App() {
  // Daftar mobil animasi di hero. addCar menambah mobil, removeCar menghapusnya
  // setelah mobil selesai melintas.
  const { cars, addCar, removeCar } = useTraffic();

  // Koneksi MQTT ke ESP32. Setiap kali ESP32 melaporkan ada kendaraan baru,
  // hook ini memanggil addCar(jalur) sehingga muncul mobil di animasi.
  const { data, brokerOK, espOnline, lastMsg, reset } = useMqtt({ onVehicle: addCar });

  // Riwayat dari Firebase: status koneksi, catatan kendaraan, dan nilai sensor cahaya.
  const { status: fbStatus, events, snapshots } = useFirebaseHistory();

  // Susunan halaman dari atas ke bawah.
  // <>...</> (Fragment) = pembungkus kosong, karena komponen harus mengembalikan satu elemen induk.
  return (
    <>
      {/* 1. Ilustrasi jalan + lampu + mobil yang mengikuti kondisi sebenarnya */}
      <Hero
        data={data}
        koneksi={{ brokerOK, espOnline, lastMsg }}
        cars={cars}
        onCarDone={removeCar}
      />

      <main className="container">
        {/* 2. Kartu ringkasan: total kendaraan, per jalur, status lampu, hemat energi */}
        <StatusStrip data={data} />

        {/* 3. Dua kolom: daftar kendaraan terakhir & info perangkat */}
        <section className="sec two">
          <VehicleLog data={data} />
          <DevicePanel data={data} brokerOK={brokerOK} lastMsg={lastMsg} onReset={reset} />
        </section>

        {/* 4. Statistik & grafik dari Firebase */}
        <HistorySection status={fbStatus} events={events} snapshots={snapshots} />

        {/* 5. Tabel 15 deteksi terakhir dari Firebase */}
        <EventTable events={events} />
      </main>

      <Footer />
    </>
  );
}
