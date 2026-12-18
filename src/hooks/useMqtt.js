/**
 * useMqtt.js — HOOK KONEKSI MQTT ke ESP32 (data real-time).
 *
 * Topik yang dipakai (TOPIK diambil dari .env):
 *   - TOPIK/status : ESP32 mengirim kondisi terbaru dalam bentuk JSON   (web BERLANGGANAN)
 *   - TOPIK/online : ESP32 mengirim "1" saat online, "0" saat terputus   (web BERLANGGANAN)
 *   - TOPIK/cmd    : web mengirim perintah, misalnya "reset"             (web MENGIRIM)
 *
 * Contoh isi JSON di TOPIK/status:
 *   { "malam": true, "lampu": "terang", "ldr": 3100, "hemat": 42.5,
 *     "total": 12, "kanan": 7, "kiri": 5, "now": 123456, "rssi": -58,
 *     "log": [ { "s": 1, "t": 120000 }, ... ] }
 *
 * Nilai yang dikembalikan:
 *   data      : JSON terakhir dari ESP32 (null kalau belum ada)
 *   brokerOK  : true kalau web tersambung ke broker MQTT
 *   espOnline : true/false dari topik online (null kalau belum diketahui)
 *   lastMsg   : waktu (ms) data terakhir diterima
 *   reset()   : mengirim perintah reset hitungan ke ESP32
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import mqtt from 'mqtt';
import { MQTT_BROKER, TOPIK } from '../config.js';

// onVehicle(jalur) dipanggil setiap hitungan sebuah jalur bertambah (0 = kanan, 1 = kiri).
export function useMqtt({ onVehicle } = {}) {
  // State: setiap nilai ini berubah, tampilan yang memakainya ikut diperbarui.
  const [data, setData] = useState(null);
  const [brokerOK, setBrokerOK] = useState(false);
  const [espOnline, setEspOnline] = useState(null);
  const [lastMsg, setLastMsg] = useState(0);

  // Ref: tempat menyimpan nilai yang perlu diingat, tapi TIDAK memicu render ulang.
  const clientRef = useRef(null);         // objek koneksi MQTT, dipakai lagi oleh reset()
  const prevRef = useRef([null, null]);   // hitungan [kanan, kiri] sebelumnya
  const onVehicleRef = useRef(onVehicle); // callback terbaru dari App

  // Selalu simpan versi terbaru callback onVehicle ke dalam ref.
  useEffect(() => {
    onVehicleRef.current = onVehicle;
  }, [onVehicle]);

  // Sambungkan ke broker SEKALI saat halaman dibuka (dependency [] = hanya sekali).
  useEffect(() => {
    const client = mqtt.connect(MQTT_BROKER, {
      // ID acak supaya tidak bentrok dengan pengguna lain di broker publik
      clientId: 'ssl-web-' + Math.random().toString(16).slice(2, 10),
      reconnectPeriod: 3000, // coba sambung ulang tiap 3 detik bila terputus
      connectTimeout: 8000,  // anggap gagal bila 8 detik belum tersambung
    });
    clientRef.current = client;

    // Tersambung → tandai OK lalu berlangganan topik status & online
    const putus = () => setBrokerOK(false);
    client.on('connect', () => {
      setBrokerOK(true);
      client.subscribe([TOPIK + '/status', TOPIK + '/online']);
    });
    // Terputus (koneksi ditutup atau internet hilang)
    client.on('close', putus);
    client.on('offline', putus);

    // Setiap ada pesan masuk dari broker
    client.on('message', (topic, msg) => {
      const teks = msg.toString(); // pesan MQTT datang sebagai bytes, ubah ke teks

      // Pesan status online ESP32: "1" = online, selain itu = offline
      if (topic === TOPIK + '/online') {
        setEspOnline(teks === '1');
        return;
      }
      if (topic !== TOPIK + '/status') return;

      // Ubah teks JSON menjadi objek. Kalau rusak, abaikan pesan ini.
      let d;
      try {
        d = JSON.parse(teks);
      } catch (e) {
        console.log('Data tidak valid', e);
        return;
      }

      // Deteksi kendaraan baru: bandingkan hitungan sekarang dengan hitungan sebelumnya.
      // Kalau bertambah, berarti ada kendaraan lewat di jalur itu → munculkan mobil animasi.
      // (prev = null artinya ini data pertama, jadi tidak dianggap kendaraan baru)
      [d.kanan, d.kiri].forEach((n, jalur) => {
        const prev = prevRef.current[jalur];
        if (prev !== null && n > prev) onVehicleRef.current?.(jalur);
        prevRef.current[jalur] = n;
      });

      // Simpan data terbaru. rssi (kekuatan WiFi) tidak selalu dikirim ESP32,
      // jadi kalau kosong pakai nilai terakhir yang diketahui.
      setData(lama => ({ ...d, rssi: d.rssi ?? lama?.rssi }));
      setLastMsg(Date.now());
    });

    // Bersih-bersih saat halaman ditutup: putuskan koneksi MQTT.
    return () => {
      client.end(true);
      clientRef.current = null;
    };
  }, []);

  // Kirim perintah "reset" ke ESP32 lewat topik cmd.
  // Hitungan sebelumnya dikosongkan agar penurunan hitungan ke 0 tidak dianggap aneh.
  // useCallback = fungsi yang sama dipakai terus (tidak dibuat ulang setiap render).
  const reset = useCallback(() => {
    clientRef.current?.publish(TOPIK + '/cmd', 'reset');
    prevRef.current = [null, null];
  }, []);

  return { data, brokerOK, espOnline, lastMsg, reset };
}
