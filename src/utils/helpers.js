/**
 * helpers.js — Konstanta, utilitas format, validasi, estimasi kalori,
 * dan helper pembuatan elemen DOM yang aman.
 */

export const CATEGORIES = Object.freeze({
  dada: 'Dada',
  punggung: 'Punggung',
  kaki: 'Kaki',
  lengan: 'Lengan',
  kardio: 'Kardio',
});

export const UNITS = Object.freeze({
  set: 'Set',
  repetisi: 'Repetisi',
  menit: 'Menit',
});

export const INTENSITY_LIMITS = Object.freeze({ min: 1, max: 1000 });
export const NAME_LIMITS = Object.freeze({ min: 2, max: 50 });

/** Estimasi kasar kkal per satuan intensitas, per kategori (untuk simulasi). */
const CALORIE_RATES = Object.freeze({
  menit: { dada: 6, punggung: 6, kaki: 7, lengan: 5, kardio: 10 },
  set: { dada: 9, punggung: 9, kaki: 12, lengan: 6, kardio: 15 },
  repetisi: { dada: 0.6, punggung: 0.6, kaki: 0.8, lengan: 0.4, kardio: 0.3 },
});

/**
 * Membuat ID unik.
 * @returns {string}
 */
export const generateId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `wo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Tanggal hari ini (zona waktu lokal) dalam format "YYYY-MM-DD".
 * @returns {string}
 */
export const todayISO = () => {
  const now = new Date();
  // Koreksi offset zona waktu agar toISOString() tidak bergeser ke tanggal UTC.
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
};

/**
 * Mengubah "YYYY-MM-DD" menjadi objek Date lokal.
 * @param {string} iso
 * @returns {Date | null} `null` jika format atau tanggal tidak valid.
 */
export const parseISODate = (iso) => {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;

  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  // Menolak tanggal yang "meluber", misalnya 2026-02-30 menjadi 2 Maret.
  const isSameDay =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return isSameDay ? date : null;
};

/**
 * @param {string} iso
 * @returns {boolean}
 */
export const isValidISODate = (iso) => parseISODate(iso) !== null;

/**
 * Memformat tanggal untuk tampilan, contoh: "Jum, 4 Des 2026".
 * @param {string} iso
 * @returns {string}
 */
export const formatDate = (iso) => {
  const date = parseISODate(iso);
  if (!date) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

/**
 * Menentukan status jadwal relatif terhadap hari ini.
 * @param {string} iso
 * @returns {'done' | 'today' | 'upcoming'}
 */
export const getScheduleStatus = (iso) => {
  const today = todayISO();
  if (iso === today) return 'today';
  return iso > today ? 'upcoming' : 'done';
};

/**
 * @param {number} value
 * @returns {string} Angka berformat lokal Indonesia, contoh: "1.250".
 */
export const formatNumber = (value) => (Number(value) || 0).toLocaleString('id-ID');

/**
 * @param {number} intensity
 * @param {string} unit
 * @returns {string} Contoh: "4 set", "30 menit".
 */
export const formatIntensity = (intensity, unit) =>
  `${formatNumber(intensity)} ${(UNITS[unit] ?? unit ?? '').toLowerCase()}`.trim();

/**
 * @param {string} category
 * @returns {string} Label kategori untuk tampilan.
 */
export const getCategoryLabel = (category) => CATEGORIES[category] ?? category ?? '-';

/**
 * Mengurutkan latihan berdasarkan tanggal tanpa mengubah array asli.
 * @param {Array<{ date: string, createdAt?: number }>} list
 * @param {'asc' | 'desc'} [order='desc']
 * @returns {Array<{ date: string, createdAt?: number }>}
 */
export const sortByDate = (list, order = 'desc') => {
  const direction = order === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const byDate = String(a.date).localeCompare(String(b.date));
    if (byDate !== 0) return byDate * direction;
    return ((a.createdAt ?? 0) - (b.createdAt ?? 0)) * direction;
  });
};

/**
 * Memvalidasi data form latihan.
 * @param {{ name?: string, category?: string, intensity?: number | string, unit?: string, date?: string }} data
 * @returns {{ isValid: boolean, errors: Record<string, string> }} `errors` berisi pesan per nama field.
 */
export const validateWorkout = ({ name = '', category = '', intensity, unit = '', date = '' } = {}) => {
  const errors = {};

  const trimmedName = String(name).trim();
  if (!trimmedName) {
    errors.name = 'Nama latihan wajib diisi.';
  } else if (trimmedName.length < NAME_LIMITS.min) {
    errors.name = `Nama latihan minimal ${NAME_LIMITS.min} karakter.`;
  } else if (trimmedName.length > NAME_LIMITS.max) {
    errors.name = `Nama latihan maksimal ${NAME_LIMITS.max} karakter.`;
  }

  // Hanya menerima value yang terdaftar, sehingga value <select> yang dimanipulasi ditolak.
  if (!Object.hasOwn(CATEGORIES, category)) {
    errors.category = 'Pilih target otot / kategori.';
  }

  const numericIntensity = Number(intensity);
  if (intensity === '' || intensity === null || intensity === undefined || Number.isNaN(numericIntensity)) {
    errors.intensity = 'Intensitas wajib diisi dengan angka.';
  } else if (
    !Number.isInteger(numericIntensity) ||
    numericIntensity < INTENSITY_LIMITS.min ||
    numericIntensity > INTENSITY_LIMITS.max
  ) {
    errors.intensity = `Intensitas harus bilangan bulat ${INTENSITY_LIMITS.min}–${INTENSITY_LIMITS.max}.`;
  }

  if (!Object.hasOwn(UNITS, unit)) {
    errors.unit = 'Pilih satuan intensitas.';
  }

  if (!date) {
    errors.date = 'Tanggal latihan wajib diisi.';
  } else if (!isValidISODate(date)) {
    errors.date = 'Format tanggal tidak valid.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Menghitung estimasi kalori terbakar (kkal).
 * @param {{ category: string, intensity: number, unit: string }} workout
 * @returns {number}
 */
export const estimateCalories = ({ category, intensity, unit }) => {
  const rate = CALORIE_RATES[unit]?.[category] ?? 0;
  const total = rate * Number(intensity);
  return Number.isFinite(total) ? Math.round(total) : 0;
};

/**
 * Membuat elemen DOM secara aman (anti-XSS) tanpa innerHTML.
 * @param {string} tag
 * @param {{ className?: string, text?: string | number, attrs?: Record<string, string | number | boolean>, dataset?: Record<string, string | number> }} [options]
 * @param {Node[]} [children]
 * @returns {HTMLElement}
 */
export const createElement = (tag, { className, text, attrs = {}, dataset = {} } = {}, children = []) => {
  const element = document.createElement(tag);

  if (className) element.className = className;
  // textContent memperlakukan input pengguna sebagai teks biasa, bukan HTML.
  if (text !== undefined && text !== null) element.textContent = String(text);

  Object.entries(attrs).forEach(([key, value]) => {
    // Atribut event handler (onclick, onerror, ...) ditolak untuk mencegah eksekusi script.
    if (/^on/i.test(key)) return;
    element.setAttribute(key, String(value));
  });

  Object.entries(dataset).forEach(([key, value]) => {
    element.dataset[key] = String(value);
  });

  children.forEach((child) => element.appendChild(child));
  return element;
};
