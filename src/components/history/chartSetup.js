/**
 * chartSetup.js — PENGATURAN GRAFIK (Chart.js).
 *
 * Berisi gaya umum semua grafik, opsi untuk grafik batang & garis, serta fungsi
 * pembentuk data grafik. Dipisah dari komponen agar HistorySection tetap ringkas.
 */

// 'chart.js/auto' otomatis mendaftarkan semua jenis grafik (bar, line, dll.)
import { Chart } from 'chart.js/auto';

// Warna yang dipakai di grafik (sama dengan warna jalur di CSS)
export const WARNA = { nila: '#2E3478', kanan: '#3F4BC4', kiri: '#1A9C7B' };

// Gaya bawaan untuk SEMUA grafik: warna teks, warna garis bantu, dan font
Chart.defaults.color = '#636881';
Chart.defaults.borderColor = '#ECEDF3';
Chart.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';
Chart.defaults.font.size = 12;

// Gaya kotak tooltip (muncul saat kursor diarahkan ke grafik)
const tooltip = {
  backgroundColor: '#181B34', padding: 10, cornerRadius: 8, displayColors: false,
  titleFont: { weight: '700' },
};

// ===== Grafik batang bertumpuk: jalur kanan + jalur kiri =====
export const opsiBatang = {
  responsive: true,              // ikut menyesuaikan lebar layar
  maintainAspectRatio: false,    // tinggi mengikuti kotak .chart-box (260px)
  animation: { duration: 250 },
  interaction: { mode: 'index', intersect: false }, // tooltip muncul per kolom, tidak harus tepat di batang
  plugins: {
    // Legenda (keterangan warna) di kiri atas
    legend: {
      display: true, position: 'top', align: 'start',
      labels: {
        usePointStyle: true, pointStyle: 'rectRounded', boxWidth: 10, boxHeight: 10,
        padding: 16, color: '#181B34', font: { weight: '600' },
      },
    },
    // Tooltip: jumlah tiap jalur + total di bagian bawah
    tooltip: {
      ...tooltip, displayColors: true, boxPadding: 4,
      callbacks: {
        label: c => ' ' + c.dataset.label + ': ' + c.parsed.y,
        footer: items => 'Total: ' + items.reduce((a, i) => a + i.parsed.y, 0) + ' kendaraan',
      },
    },
  },
  scales: {
    // stacked: batang jalur kanan & kiri ditumpuk menjadi satu batang
    x: { stacked: true, grid: { display: false } },
    // precision 0 = angka sumbu Y selalu bulat (tidak ada "1,5 kendaraan")
    y: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, border: { display: false } },
  },
};

// Satu "seri" batang (satu jalur) dengan gayanya
const seri = (label, data, warna) => ({
  label, data, backgroundColor: warna, borderRadius: 3,
  borderSkipped: 'start', maxBarThickness: 26, stack: 'jalur',
});

// Membentuk data grafik batang dari hasil olahRiwayat (perJam / perHari)
export const dataBatang = ({ labels, kanan, kiri }) => ({
  labels,
  datasets: [seri('Jalur kanan', kanan, WARNA.kanan), seri('Jalur kiri', kiri, WARNA.kiri)],
});

// ===== Grafik garis nilai sensor cahaya =====
export const opsiGaris = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 250 },
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false }, // hanya satu garis, jadi legenda tidak perlu
    tooltip: { ...tooltip, callbacks: { label: c => 'Sensor cahaya ' + c.parsed.y } },
  },
  scales: {
    x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } }, // maksimal 8 label jam
    y: { min: 0, max: 4095, border: { display: false } },         // rentang ADC ESP32 (12-bit)
  },
};

// Membentuk data grafik garis: labels = jam, nilai = angka LDR
export const dataGaris = (labels, nilai) => ({
  labels,
  datasets: [{
    data: nilai, borderColor: WARNA.nila, borderWidth: 2, fill: 'origin', // area di bawah garis diwarnai
    backgroundColor: 'rgba(46,52,120,.07)', pointRadius: 0, pointHoverRadius: 5, // titik muncul saat disorot
    pointHoverBackgroundColor: WARNA.nila, tension: 0.3, // tension = garis sedikit melengkung
  }],
});
