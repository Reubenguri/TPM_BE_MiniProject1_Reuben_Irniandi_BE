# 💪 Hussfit: A workout tracker

**TPM BE Mini Project 1 — Reuben Irniandi (BE)**

Aplikasi web untuk **mencatat log fitness dan menyusun jadwal latihan rutin**. Dibangun murni dengan
HTML5, CSS3, dan Vanilla JavaScript (ES Modules), tanpa framework atau library eksternal.

## ✨ Fitur

| Fitur | Keterangan |
| --- | --- |
| **Form input latihan** | Nama latihan, target otot / kategori (Dada, Punggung, Kaki, Lengan, Kardio), intensitas + satuan (set / repetisi / menit), dan tanggal latihan. |
| **Validasi form** | Ada `<label>` di setiap field dan pesan error per field. Error hilang saat field diperbaiki. |
| **CRUD in-memory** | Tambah, edit, dan hapus latihan di array of objects (`src/data/state.js`). |
| **Simulasi async** | *"Mengalkulasi Estimasi Kalori Terbakar & Menyimpan ke Server..."*: `Promise` + `setTimeout` 1.5 detik, `async/await`, `try...catch`, dan peluang gagal acak 10% untuk menguji penanganan error. |
| **Ringkasan** | Total sesi, total kalori, dan jumlah latihan yang masih terjadwal. |
| **Status jadwal** | Setiap kartu diberi label *Selesai*, *Hari ini*, atau *Terjadwal* berdasarkan tanggal. |
| **DOM aman (anti-XSS)** | Tanpa `innerHTML`. Data pengguna ditampilkan lewat `createElement` + `textContent`. |
| **Responsif** | Dua kolom di desktop, satu kolom di ponsel. |

## 📁 Struktur Folder

```
TPM_BE_MiniProject1_ReubenIrniandi_BE/
├── index.html            # Struktur halaman, form, dan list
├── css/
│   └── style.css         # Styling responsif (CSS murni)
├── src/
│   ├── data/
│   │   └── state.js      # CRUD in-memory (array of objects)
│   ├── utils/
│   │   ├── helpers.js    # Validasi, format, estimasi kalori, DOM helper aman
│   │   └── asyncSim.js   # Simulasi async (Promise + setTimeout + try...catch)
│   ├── ui/
│   │   └── render.js     # Render DOM & event listener
│   └── app.js            # Entry point: menghubungkan UI, state, dan async
├── .gitignore
├── package.json          # "type": "module"
└── README.md
```

## Cara Menjalankan

ES Modules **tidak bisa** dibuka langsung lewat `file://`, jadi gunakan static server lokal.

**Opsi A — VS Code Live Server (disarankan)**
1. Install ekstensi **Live Server** (Ritwick Dey).
2. Klik kanan `index.html` lalu pilih **Open with Live Server**.

**Opsi B — Terminal (perlu Node.js)**
```bash
npm start   # menjalankan: npx live-server .
```

## 🧑‍💻 Pembagian Kerja (Tutor / Guidance Mode)

| File | Status |
| --- | --- |
| `index.html`, `css/style.css` | ✅ Lengkap (dibuat AI) |
| `src/ui/render.js`, `src/utils/helpers.js` | ✅ Lengkap (dibuat AI) |
| `package.json`, `.gitignore`, `README.md` | ✅ Lengkap (dibuat AI) |
| `src/data/state.js` | ✅ Dikerjakan sendiri (dari template `// TODO:`) |
| `src/utils/asyncSim.js` | ✅ Dikerjakan sendiri (dari template `// TODO:`) |
| `src/app.js` | ✅ Dikerjakan sendiri (dari template `// TODO:`) |

### Isi yang dikerjakan sendiri
1. **`state.js`**: CRUD in-memory, yaitu `getAllWorkouts`, `getWorkoutById`, `addWorkout`, `updateWorkout` (melindungi `id` & `createdAt`), dan `deleteWorkout`.
2. **`asyncSim.js`**: `delay()` dengan `Promise` + `setTimeout`, serta `simulateCalorieCalcAndSave()` dengan `async/await`, `try...catch`, dan *re-throw* error.
3. **`app.js`**: `init()`, `refreshUI()`, `handleSubmit` (validasi + `try...catch...finally`), `handleEdit`, `handleDelete`, dan `handleCancelEdit`.

> 💡 Untuk menguji alur gagal, ubah `FAILURE_RATE` menjadi `1` di `asyncSim.js` lalu simpan sebuah latihan.

### Checklist konsep JavaScript yang dilatih
- [x] ES Modules (`import` / `export`)
- [x] Arrow function, template literal, destructuring, spread operator
- [x] Array methods: `push`, `find`, `findIndex`, `filter` (di `state.js`)
- [ ] Bonus: versi *immutable* `updateWorkout` memakai `map`
- [x] `Promise` + `setTimeout`
- [x] `async` / `await` + `try...catch...finally`

## 📐 Model Data

```js
{
  id: 'uuid',               // generateId()
  name: 'Bench Press',
  category: 'dada',         // dada | punggung | kaki | lengan | kardio
  intensity: 4,
  unit: 'set',              // set | repetisi | menit
  date: '2026-12-04',       // YYYY-MM-DD
  calories: 36,             // hasil estimasi dari asyncSim
  createdAt: 1764800000000,
  updatedAt: 1764800000000  // opsional
}
```

> Estimasi kalori hanya perkiraan kasar untuk simulasi, bukan rujukan medis.

# Author 
Created by Reuben Irniandi - 3002766194 " Hussfit: A workout tracker" "TPM BE Mini Project 1 — Reuben Irniandi (BE)"
