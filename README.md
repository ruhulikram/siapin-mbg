# SiapinMBG (Siapkan Makan Bergizi Gratis) 🍱

[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite)](https://vite.dev)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)

**SiapinMBG** adalah aplikasi web edukasi interaktif berbasis *mini-game* untuk merancang dan menyusun menu Makan Bergizi Gratis (MBG) bagi siswa sekolah (SD, SMP, hingga SMA) menggunakan mekanisme *drag-and-drop*. Aplikasi ini dirancang untuk mempermudah anak-anak, guru, maupun perancang menu dalam memahami kandungan gizi makanan secara menyenangkan, visual, dan instan.

Versi ini berjalan sepenuhnya di sisi klien (**Stand-alone Edition**) tanpa memerlukan server/backend database eksternal (menggunakan `localStorage` dan katalog JSON lokal), sehingga dapat di-host dengan mudah di platform statis seperti GitHub Pages, Netlify, Vercel, atau Cloudflare Pages, serta mendukung akses luring (*offline*) melalui fitur PWA.

---

## ✨ Fitur Utama

- **Compartment Ompreng (5 Sekat)**: Area drop utama dengan layout baki/ompreng berbahan stainless steel standar sekolah yang terdiri dari sekat Karbohidrat, Protein, Sayur, Buah, dan Tambahan.
- **Katalog Lauk Kaya Pilihan (100+ Item)**: Katalog komprehensif berisi lauk-pauk khas Indonesia dan mancanegara lengkap dengan nilai gizi, takaran porsi, estimasi harga, alergen, dan *fun fact* menarik.
- **Kalkulasi Gizi Real-time (Nutrition Facts)**: Panel gizi bergaya label FDA/BPOM yang menampilkan indikator pencapaian kalori, protein, lemak, dan karbohidrat secara instan dengan visualisasi progress bar yang responsif terhadap penambahan/pengurangan lauk.
- **Target AKG Fleksibel**: Target gizi disesuaikan dengan **AKG Permenkes No. 28 Tahun 2019** berdasarkan jenjang usia dan jenis kelamin (SD 7-9 tahun, SD 10-12 tahun, SMP 13-15 tahun, dan SMA 16-18 tahun).
- **Template & Preset MBG**: 10 preset kombinasi menu makanan siap saji (misal: Klasik Indonesia, Padang, Sunda, Jepang Sehat, Tinggi Protein, dll.) untuk memandu pengguna pemula.
- **Ekspor Kartu Menu (PNG)**: Memungkinkan pengguna mengunduh hasil kreasi ompreng lengkap dengan nama menu, resep, diagram gizi, dan QR Code ke dalam gambar berformat PNG siap bagikan.
- **Berbagi Tanpa Database (URL State Sharing)**: Mengompresi kondisi isi ompreng pengguna menjadi string pendek di hash URL menggunakan pustaka `lz-string`. Link dapat disalin dan dibuka oleh orang lain untuk langsung memuat menu yang sama secara instan.
- **PWA & Offline-First Ready**: Didukung oleh Service Worker untuk memastikan aplikasi tetap dapat dimuat dan digunakan meskipun tanpa koneksi internet.

---

## 🛠️ Tech Stack

### Frontend & Logic
- **Vite 6** - Build tool generasi baru yang super cepat.
- **React 18** - Framework UI berbasis komponen.
- **TypeScript** - Menjamin tipe data lauk dan gizi yang presisi.
- **Tailwind CSS v3** - Kerangka kerja CSS berbasis utilitas untuk tampilan modern dan responsif.
- **Zustand** - Pengelola status (*state management*) yang ringan dan reaktif.
- **Immer** - Mempermudah pengelolaan state mutasi immutable di Zustand.

### Interaksi & Grafis
- **@dnd-kit/core** & **@dnd-kit/sortable** - Pustaka *drag-and-drop* modern dengan performa tinggi dan aksesibilitas (a11y) yang baik.
- **Framer Motion** - Menghidupkan micro-interaction, transisi halaman, serta animasi ompreng.
- **Lucide React** - Set ikon modern yang bersih dan konsisten.
- **html-to-image** - Mengonversi elemen DOM (kartu menu) menjadi gambar PNG berkualitas tinggi secara instan.
- **lz-string** - Kompresi string state ompreng ke URL hash untuk fitur *sharing*.

---

## 📂 Struktur Direktori

Berikut adalah susunan folder utama di dalam proyek ini:

```text
siapinmbg/
├── public/
│   ├── assets/              # Aset visual (gambar lauk, ompreng, ui)
│   ├── data/                # Sumber data JSON statis (katalog, preset, targets)
│   │   ├── katalog-lauk.json
│   │   ├── mbg-presets.json
│   │   └── nutrition-targets.json
│   └── manifest.webmanifest # Manifest PWA
├── src/
│   ├── components/          # Komponen UI reusable (Landing, Workspace, Result)
│   │   ├── landing/
│   │   ├── workspace/       # Ompreng, Drawer Katalog, NutritionPanel, LaukCard, dll.
│   │   ├── result/          # Preview, ExportButtons
│   │   └── ui/              # Button, badge, modal dsb.
│   ├── hooks/               # Custom hooks (useNutritionCalc, useLocalStorage, dsb.)
│   ├── lib/                 # Fungsi pembantu (logika AKG, share URL encoder)
│   ├── pages/               # Halaman utama (Landing.tsx, Workspace.tsx, Result.tsx)
│   ├── store/               # Zustand state store (omprengStore.ts)
│   ├── types/               # TypeScript interfaces & types
│   ├── App.tsx              # Entry component & routing
│   ├── index.css            # Stylesheet utama & konfigurasi Tailwind
│   └── main.tsx             # DOM mounting
├── tailwind.config.js       # Konfigurasi kustom tema warna & tipografi Tailwind
├── vite.config.ts           # Konfigurasi plugin Vite (React, PWA, Image Optimizer)
└── package.json             # Manajer dependensi & skrip NPM
```

---

## 🚀 Memulai Aplikasi secara Lokal

Ikuti langkah-langkah di bawah ini untuk menjalankan SiapinMBG di komputer lokal Anda:

### Prasyarat
Pastikan Anda sudah menginstal:
- [Node.js](https://nodejs.org/) (versi 18 atau yang terbaru)
- [NPM](https://www.npmjs.com/) atau Yarn / PNPM

### Langkah Penginstalan

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com/ruhulikram/siapin-mbg.git
   cd siapin-mbg
   ```

2. **Instal seluruh dependensi proyek:**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
   Setelah berhasil, buka tautan `http://localhost:5173` di browser Anda.

4. **Membuat build produksi:**
   ```bash
   npm run build
   ```
   Hasil build siap deploy akan berada di dalam direktori `dist/`.

5. **Pratinjau build produksi secara lokal:**
   ```bash
   npm run preview
   ```

---

## 📝 Konfigurasi Database Lokal (JSON)

Anda dapat dengan mudah memperbarui katalog makanan, target gizi, atau menu preset dengan mengubah berkas JSON berikut di folder `public/data/`:

1. **`katalog-lauk.json`**: Menampung daftar semua bahan pangan/makanan. Setiap lauk memiliki properti kategori (`Karbohidrat`, `Protein`, `Sayur`, `Buah`, `Tambahan`), informasi gizi per takaran porsi (`calories`, `protein`, `fat`, `carbs`, `fiber`, `sodium`), tag diet (`halal`, `vegetarian`, dll.), alergen, serta *fun fact* edukatif.
2. **`nutrition-targets.json`**: Mengatur batas target zat gizi per sekali makan berdasarkan Peraturan Menteri Kesehatan Republik Indonesia tentang Angka Kecukupan Gizi (AKG) yang dianjurkan.
3. **`mbg-presets.json`**: Menyimpan kombinasi preset makanan siap saji yang dapat dimuat secara instan oleh pengguna.

---

## 🤝 Kontribusi

Kontribusi selalu terbuka! Jika Anda ingin meningkatkan UI/UX, menambahkan data lauk baru ke katalog, atau memperbaiki bug:
1. Fork repositori ini.
2. Buat branch fitur baru (`git checkout -b fitur-baru`).
3. Commit perubahan Anda (`git commit -m 'Menambahkan fitur baru yang keren'`).
4. Push ke branch tersebut (`git push origin fitur-baru`).
5. Ajukan Pull Request.

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE). Anda bebas menggunakannya untuk tujuan edukasi, akademik, maupun pengembangan non-komersial.
