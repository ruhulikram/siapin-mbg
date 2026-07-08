AZDE3RD5# Rancangan Siapimbg (v2 — Stand-alone Edition)

**Siapimbg** (Siapkan Makan Bergizi Gratis) — aplikasi web edukasi berbasis *mini-game* untuk merakit menu MBG (Makan Bergizi Gratis) bagi siswa lewat *drag-and-drop*, dengan kalkulasi gizi *real-time* dan ekspor hasil ke PNG.

Versi ini di-*refactor* menjadi **stand-alone** (tanpa Firebase / backend), sehingga bisa di-*host* di mana pun (GitHub Pages, Netlify, Vercel) tanpa biaya operasional, dan tetap bisa berjalan *offline* lewat PWA.

---

## 1. Filosofi Desain

| Prinsip | Penjabaran |
|---|---|
| **Edukatif, bukan menggurui** | Setiap interaksi memberi info gizi tanpa terasa seperti pelajaran sekolah. |
| **Visual-first** | Anak SD-SMP harus paham hanya dari ikon & warna, tidak perlu baca paragraf panjang. |
| **Realistis kuliner** | Lauk yang ditawarkan adalah lauk MBG nyata (Indonesia + Dunia), bukan ilustrasi generik. |
| **Tanpa *gatekeeping*** | Tidak ada *paywall*, login, atau iklan. Buka langsung pakai. |
| **Performa tinggi** | Aset di-*lazy load*, target *first contentful paint* < 1.5 detik di 3G. |

---

## 2. Perubahan Arsitektur (Firebase → Stand-alone)

| Aspek | Rancangan Lama | Rancangan Baru |
|---|---|---|
| Database katalog | Firebase Firestore | `katalog-lauk.json` (static, di-*bundle* ke build) |
| Penyimpanan racikan user | Firestore | `localStorage` (key: `siapimbg:racikan`) |
| Hosting | Firebase Hosting | GitHub Pages / Netlify / Vercel / Cloudflare Pages |
| Auth | Firebase Auth | Tidak ada (anonim, tidak perlu *sign-in*) |
| Aset gambar | Cloud Storage | `/public/assets/` (PNG dengan *fallback* SVG) |
| *Offline support* | — | PWA (Service Worker + Workbox) |
| *Sharing* | Firebase Dynamic Links | Web Share API + URL *encoding* state ke *query string* |

Konsekuensinya: ukuran bundle final harus dijaga (target < 500 KB tanpa gambar), dan gambar lauk pakai format `.webp` (fallback `.png`) dengan *placeholder* SVG saat *loading*.

---

## 3. Tech Stack Final

### Inti
- **Vite 5** + **React 18** + **TypeScript** (TS opsional, tapi sangat membantu untuk schema lauk)
- **Tailwind CSS v3** — desain *sleek* tanpa CSS kustom berlebih
- **@dnd-kit/core** + `@dnd-kit/sortable` — `react-beautiful-dnd` sudah *unmaintained*, jangan dipakai

### State & Logika
- **Zustand** — *state management* ringan (~1 KB), lebih cocok daripada Redux untuk skala ini
- **Immer** (built-in di Zustand) untuk update *state* immutable
- **React Router v6** — navigasi Landing → Workspace → Result

### Visual & Animasi
- **Framer Motion** — animasi *drag*, *drop*, dan transisi halaman
- **Lucide React** — *icon set* konsisten, tree-shakeable
- **html-to-image** (lebih ringan dari `html2canvas`, ~30 KB vs ~200 KB) untuk ekspor PNG

### PWA & Build
- **vite-plugin-pwa** (Workbox di belakangnya) — offline support + installable
- **vite-plugin-image-optimizer** — kompres aset otomatis

### Testing (opsional, direkomendasikan)
- **Vitest** untuk unit test logika hitung gizi
- **Playwright** untuk E2E (drag-drop flow)

---

## 4. Struktur Folder

```
siapimbg/
├── public/
│   ├── assets/
│   │   ├── lauk/          # 100 gambar lauk (.webp)
│   │   ├── ompreng/       # ompreng kosong, kompartemen
│   │   └── ui/            # logo, watermark, ikon kategori
│   ├── data/
│   │   ├── katalog-lauk.json
│   │   ├── mbg-presets.json
│   │   └── nutrition-targets.json
│   └── manifest.webmanifest
├── src/
│   ├── components/
│   │   ├── landing/
│   │   ├── workspace/
│   │   │   ├── Ompreng.tsx          # area drop utama
│   │   │   ├── Drawer.tsx           # katalog floating
│   │   │   ├── NutritionPanel.tsx   # tabel gizi
│   │   │   ├── LaukCard.tsx         # item draggable
│   │   │   └── CategoryFilter.tsx
│   │   ├── result/
│   │   │   ├── ResultPreview.tsx
│   │   │   └── ExportButtons.tsx
│   │   └── ui/                      # tombol, badge, modal reusable
│   ├── hooks/
│   │   ├── useNutritionCalc.ts      # reduce + target check
│   │   ├── useLocalStorage.ts
│   │   └── useExportImage.ts
│   ├── store/
│   │   └── omprengStore.ts          # zustand
│   ├── lib/
│   │   ├── nutrition.ts             # logika AKG, status gizi
│   │   ├── share.ts                 # encode/decode state ke URL
│   │   └── constants.ts
│   ├── pages/
│   │   ├── Landing.tsx
│   │   ├── Workspace.tsx
│   │   └── Result.tsx
│   └── App.tsx
├── tailwind.config.js
├── vite.config.ts
└── package.json
```

---

## 5. Schema Data (di-*upgrade*)

### Lauk
```json
{
  "id": "lk_001",
  "name": "Nasi Putih",
  "name_en": "Steamed White Rice",
  "category": "Karbohidrat | Protein | Sayur | Buah | Tambahan",
  "subcategory": "Nasi",
  "region": "Indonesia",
  "image_url": "/assets/lauk/nasi-putih.webp",
  "serving_size": "150g (1 centong)",
  "serving_grams": 150,
  "nutrition": {
    "calories": 195,
    "protein": 4.0,
    "fat": 0.4,
    "carbs": 42.0,
    "fiber": 0.6,
    "sodium": 1
  },
  "tags": ["halal", "vegetarian", "gluten-free"],
  "allergens": [],
  "price_estimate": 2000,
  "fun_fact": "1 centong nasi setara energi untuk bersepeda 10 menit."
}
```

Penambahan dari schema lama:
- `name_en` → bilingual *toggle*
- `subcategory`, `region` → filter lebih granular
- `serving_size` + `serving_grams` → nilai gizi jelas per porsi, bukan per 100g
- `nutrition.fiber`, `nutrition.sodium` → indikator gizi tambahan
- `tags`, `allergens` → filter alergi & halal
- `price_estimate` → mode "*budget MBG*"
- `fun_fact` → modal edukasi saat *hover*

### Preset MBG (`mbg-presets.json`)
Sekitar 10 racikan template yang bisa di-*load* sekali klik untuk *onboarding*. Berguna untuk:
- Tutorial pertama kali pakai
- Inspirasi user yang stuck
- Demo untuk *stakeholder*

### Target Gizi (`nutrition-targets.json`)
Berdasarkan **AKG Permenkes No. 28 Tahun 2019** (per kali makan = ~30% AKG harian):

| Kelompok | Kalori | Protein | Lemak | Karbo |
|---|---|---|---|---|
| Anak SD (7-9 thn) | 540 kcal | 16.5 g | 16.5 g | 75 g |
| Anak SD (10-12, P) | 600 kcal | 21 g | 18 g | 90 g |
| Anak SD (10-12, L) | 615 kcal | 21 g | 18 g | 90 g |
| SMP (13-15, P) | 615 kcal | 24 g | 21 g | 90 g |
| SMP (13-15, L) | 720 kcal | 24 g | 24 g | 105 g |
| SMA (16-18, P) | 645 kcal | 22.5 g | 22.5 g | 90 g |
| SMA (16-18, L) | 795 kcal | 25.5 g | 25.5 g | 120 g |

---

## 6. Halaman & Fitur

### 6.1 Landing Page
- Judul **Siapimbg** dengan *kerning* lebar, *sans-serif tebal* (font: *Inter* atau *Plus Jakarta Sans*).
- *Subtitle* singkat: *"Racik menu Makan Bergizi Gratis-mu, pelajari gizinya."*
- Aset ompreng kosong di tengah, animasi *float* halus (Framer Motion).
- Tombol utama **Racik MBG** (primary, warna aksen).
- Tombol sekunder **Lihat Preset** (langsung *load* salah satu preset MBG).
- *Footer* mini: "Tanpa login. Data tersimpan di perangkatmu."

### 6.2 Workspace (halaman inti)

**Layout (desktop):**
```
┌───────────────────────────────────────────────────────────┐
│ [Logo]   [Nama Menu: ___________ ]      [Target: SD ▼]    │
├───────┬───────────────────────────────┬───────────────────┤
│       │                               │                   │
│ Isi   │        OMPRENG (5 sekat)      │  NUTRITION FACTS  │
│ MBG   │                               │                   │
│ (btn) │   ┌─────┬───────┬─────┐       │  Kalori   480/600 │
│       │   │Karbo│Protein│Buah │       │  ████████░░  80%  │
│       │   ├─────┴───────┼─────┤       │                   │
│       │   │  Sayur      │ (+) │       │  Protein   18/21g │
│       │   │             │     │       │  Lemak     12/18g │
│       │   └─────────────┴─────┘       │  Karbo     65/90g │
│       │                               │                   │
└───────┴───────────────────────────────┴───────────────────┘
```

**Layout (mobile):** *stacking vertical* — ompreng di atas, *drawer* katalog *full-screen modal*, panel gizi *collapsible sheet* di bawah.

**Detail komponen:**

1. **Top bar**
   - Input nama menu (placeholder: *"MBG Spesial Senin..."*)
   - Indikator target gizi (dropdown sederhana: SD / SMP / SMA)
   - Tombol **Reset** (konfirmasi dulu lewat modal)
   - Tombol **Simpan MBG** (disabled kalau syarat dasar belum terpenuhi, beri *tooltip* alasannya)

2. **Drawer Katalog (kiri)**
   - Awalnya *collapsed* (hanya tombol "Isi MBG" + jumlah item terpilih)
   - Klik → *slide-in* dari kiri, lebar ~360px
   - Tab kategori: **Karbohidrat** / **Protein** / **Sayur** / **Buah** / **Tambahan**
   - *Search bar* di atas (cari "ayam", "tempe", dll.)
   - *Chip filter*: Indonesia / Dunia, Halal, Vegetarian
   - Setiap kartu lauk: gambar, nama, mini-info kalori, ikon *drag handle*
   - *Hover/long-press* → tooltip *fun_fact*

3. **Ompreng (tengah)**
   - Gambar ompreng bentuk nampan/tray *stainless steel* asli dengan **5 sekat**:
     - Atas: Karbo (kiri), Protein (tengah), Buah (kanan, lebih kecil)
     - Bawah: Sayur (kiri, kotak lebar), Tambahan (kanan, lingkaran untuk minuman/ekstra)
   - Setiap sekat adalah *droppable zone* dengan validasi kategori (sekat Tambahan bebas diisi lauk/minuman apa saja).
   - Item yang sudah masuk bisa di-klik untuk *remove* (tombol X muncul saat hover)
   - Animasi *bounce* saat item masuk, *shake* saat ditolak

4. **Panel Nutrition Facts (kanan)**
   - Bergaya **label kemasan FDA/BPOM**: border tebal, *typography* tegas (font *mono* atau *Inter Tight*)
   - 4 *progress bar* utama (Kalori, Protein, Lemak, Karbo) dengan warna:
     - Abu-abu (< 50% target)
     - Kuning (50-90%)
     - Hijau (90-110% — *sweet spot*)
     - Oranye (110-130%)
     - Merah (> 130% — berlebih)
   - Mini-metrics tambahan: Serat, Sodium, Estimasi Biaya (Rp)
   - *Toggle* "Tampilkan detail per lauk" (akordeon)

5. **Aksi**
   - **Simpan MBG** aktif jika: minimal 1 karbo + 1 protein + 1 sayur ada, dan kalori ≥ 50% target.
   - Tombol sekunder **Lengkapi Otomatis** — saran AI sederhana (rule-based) untuk mencapai target.

### 6.3 Result / Export
- *Modal* atau halaman terpisah dengan *preview* hasil racikan dalam format kartu yang siap di-*share*.
- Komposisi *preview*: ompreng + nama menu + tabel gizi mini + watermark **Siapimbg** + QR code (link kembali ke racikan).
- Tombol:
  - **Download PNG** (1080×1350, format Instagram-friendly)
  - **Bagikan** (Web Share API → fallback *copy link*)
  - **Salin Resep** (text format)
  - **Racik Lagi** (kembali ke workspace, *state* tetap)

---

## 7. Logika Hitung Gizi (Real-time)

```typescript
// src/hooks/useNutritionCalc.ts
export function useNutritionCalc(items: LaukItem[], target: NutritionTarget) {
  return useMemo(() => {
    const total = items.reduce(
      (acc, item) => ({
        calories: acc.calories + item.nutrition.calories,
        protein:  acc.protein  + item.nutrition.protein,
        fat:      acc.fat      + item.nutrition.fat,
        carbs:    acc.carbs    + item.nutrition.carbs,
        fiber:    acc.fiber    + (item.nutrition.fiber ?? 0),
        sodium:   acc.sodium   + (item.nutrition.sodium ?? 0),
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0, sodium: 0 }
    );

    const status = {
      calories: getStatus(total.calories, target.calories),
      protein:  getStatus(total.protein,  target.protein),
      fat:      getStatus(total.fat,      target.fat),
      carbs:    getStatus(total.carbs,    target.carbs),
    };

    const canSave =
      items.some(i => i.category === 'Karbohidrat') &&
      items.some(i => i.category === 'Protein') &&
      items.some(i => i.category === 'Sayur') &&
      total.calories >= target.calories * 0.5;

    return { total, status, canSave };
  }, [items, target]);
}

function getStatus(actual: number, target: number) {
  const pct = (actual / target) * 100;
  if (pct < 50)  return 'kurang';
  if (pct < 90)  return 'mendekati';
  if (pct <= 110) return 'tepat';
  if (pct <= 130) return 'berlebih';
  return 'sangat-berlebih';
}
```

---

## 8. Palet Warna (Tailwind config)

```js
// tailwind.config.js
colors: {
  brand: {
    50:  '#F0FDF4',
    500: '#16A34A',   // hijau utama (akses tombol primary, progress "tepat")
    600: '#15803D',
    700: '#166534',
  },
  surface: {
    DEFAULT: '#FFFFFF',
    muted:   '#F8FAFC',
    border:  '#E2E8F0',
  },
  ink: {
    DEFAULT: '#0F172A',  // teks utama
    muted:   '#475569',
    soft:    '#94A3B8',
  },
  status: {
    low:    '#94A3B8',   // abu — kurang
    near:   '#F59E0B',   // kuning — mendekati
    good:   '#16A34A',   // hijau — tepat
    over:   '#F97316',   // oranye — berlebih
    danger: '#DC2626',   // merah — sangat berlebih
  },
}
```

Tipografi:
- *Display* (judul): **Plus Jakarta Sans Bold**
- *Body*: **Inter**
- *Nutrition label*: **Inter Tight** (tabular nums aktif)

---

## 9. Persistensi (localStorage)

| Key | Isi |
|---|---|
| `siapimbg:racikan-aktif` | State workspace saat ini (auto-save tiap perubahan, *debounced* 500ms) |
| `siapimbg:history` | Array dari 20 racikan terakhir yang disimpan |
| `siapimbg:favorites` | ID racikan yang ditandai *favorit* |
| `siapimbg:settings` | Target group (SD/SMP/SMA), bahasa, *theme* |

Semua di-*encode* JSON, *quota check* sebelum *write* (localStorage ~5MB).

---

## 10. Sharing via URL (tanpa backend)

Kompres state racikan ke *URL hash* dengan `lz-string`:

```
https://siapimbg.app/r#N4IgZg9grg... (string LZ-compressed)
```

Saat URL dibuka:
1. Decode hash → state
2. *Load* ke workspace
3. User bisa *edit* dan *share* ulang

Keuntungan: tidak butuh database, link permanen, *privacy-friendly*.

---

## 11. Fitur Ekstra (Phase 2, opsional)

| Fitur | Deskripsi | Effort |
|---|---|---|
| **Mode Tantangan Harian** | Tantangan dengan *constraint* (mis: "Susun MBG < 600 kcal & > 20g protein") | Sedang |
| **Mode Budget** | Constraint biaya maksimal Rp 15.000 | Kecil |
| **Skor & Badge** | Poin berdasarkan akurasi target gizi, badge: *Ahli Gizi Junior*, dst. | Sedang |
| **Multibahasa** | ID / EN toggle | Kecil |
| **Mode Guru/Sekolah** | Halaman terpisah untuk membuat *worksheet* siswa & cetak | Besar |
| **Statistik Personal** | Visualisasi pola gizi dari history (Recharts) | Sedang |
| **Audio Feedback** | Bunyi *click* halus saat drop (toggleable) | Kecil |
| **Print-friendly** | Stylesheet `@media print` untuk cetak resep | Kecil |

---

## 12. Aksesibilitas (a11y) — Wajib

- Semua *drag-and-drop* punya **fallback keyboard** (Tab + Space untuk *pick up*, Arrow untuk pindah, Enter untuk drop) — `@dnd-kit` mendukung *out of the box*.
- *Contrast ratio* minimal **4.5:1** untuk teks normal, **3:1** untuk teks besar.
- *ARIA labels* di setiap elemen interaktif.
- *Screen reader announcement* saat item ditambah/dihapus dari ompreng.
- *Focus ring* yang jelas (jangan `outline: none` tanpa pengganti).
- Bisa di-*navigate* 100% tanpa mouse.

---

## 13. SEO & Metadata

- `<title>`: *Siapimbg — Racik Menu Makan Bergizi Gratis*
- *Open Graph image*: ompreng default berisi preset MBG paling seimbang
- *Twitter Card*: `summary_large_image`
- *Sitemap* statis (cuma 3 halaman)
- Schema.org `WebApplication`

---

## 14. Roadmap Pengembangan (Sprint Plan)

| Sprint | Durasi | Fokus |
|---|---|---|
| **1** | 1 minggu | Setup Vite + Tailwind + struktur folder, Landing Page, schema JSON, 20 lauk pertama |
| **2** | 1 minggu | Workspace UI (statis), drawer katalog, semua 100 lauk masuk |
| **3** | 1 minggu | Logika drag-and-drop + nutrition calc + Zustand store |
| **4** | 1 minggu | Result page, export PNG, sharing URL, localStorage |
| **5** | 3 hari | PWA, optimasi performa, a11y audit, testing |
| **6** | 2 hari | Deploy + dokumentasi user |

Total: **~6 minggu** untuk versi 1.0 yang siap produksi.

---

## 15. File yang Dilampirkan

1. **`katalog-lauk.json`** — 100 item lauk lengkap (Karbohidrat 20, Protein 40, Sayur 25, Buah 15) dengan nilai gizi per porsi realistis.
2. **`mbg-presets.json`** — 10 preset menu MBG (Klasik Indonesia, Padang, Sunda, Jawa Timur, Pesisir, Mediterania, Jepang Sehat, Tinggi Protein, Anak SD, Vegetarian).
3. **`nutrition-targets.json`** — Target AKG per kelompok usia (SD-SMA, putra-putri).

Ketiga file ini bisa langsung dimasukkan ke `public/data/` dan di-`fetch` saat aplikasi *boot*, atau di-`import` langsung jika pakai TypeScript dengan `resolveJsonModule`.
