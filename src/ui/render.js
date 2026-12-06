/**
 * render.js — Manipulasi DOM dan pemasangan event listener.
 * Data pengguna hanya ditampilkan melalui textContent atau value (tanpa innerHTML).
 */

import {
  createElement,
  formatDate,
  formatIntensity,
  formatNumber,
  getCategoryLabel,
  getScheduleStatus,
  sortByDate,
  todayISO,
} from '../utils/helpers.js';

export const DEFAULT_LOADING_MESSAGE = 'Mengalkulasi Estimasi Kalori Terbakar & Menyimpan ke Server...';

const FIELD_NAMES = ['name', 'category', 'intensity', 'unit', 'date'];
const STATUS_TIMEOUT_MS = 3500;

const SCHEDULE_TAGS = {
  done: { label: 'Selesai', className: 'tag tag--done' },
  today: { label: 'Hari ini', className: 'tag tag--today' },
  upcoming: { label: 'Terjadwal', className: 'tag tag--upcoming' },
};

const $ = (selector) => document.querySelector(selector);
const getForm = () => $('#workout-form');
const getControl = (field) => getForm().elements.namedItem(field);

let statusTimerId = null;

/* ---------- Form ---------- */

/**
 * Membaca nilai seluruh field form.
 * @returns {{ name: string, category: string, intensity: number | '', unit: string, date: string }}
 */
export const getFormData = () => {
  const rawIntensity = getControl('intensity').value;
  return {
    name: getControl('name').value.trim(),
    category: getControl('category').value,
    intensity: rawIntensity === '' ? '' : Number(rawIntensity),
    unit: getControl('unit').value,
    date: getControl('date').value,
  };
};

/**
 * Menampilkan pesan error per field dan memfokuskan field pertama yang tidak valid.
 * @param {Record<string, string>} [errors={}]
 */
export const showFieldErrors = (errors = {}) => {
  FIELD_NAMES.forEach((field) => {
    const message = errors[field] ?? '';
    const errorEl = $(`#error-${field}`);
    const control = getControl(field);

    if (errorEl) errorEl.textContent = message;
    if (control) {
      control.classList.toggle('is-invalid', Boolean(message));
      control.setAttribute('aria-invalid', String(Boolean(message)));
    }
  });

  const firstInvalid = FIELD_NAMES.find((field) => errors[field]);
  if (firstInvalid) getControl(firstInvalid)?.focus();
};

/** Menghapus semua pesan error pada form. */
export const clearFieldErrors = () => showFieldErrors({});

/**
 * Menghapus pesan error satu field.
 * @param {string} field
 */
const clearFieldError = (field) => {
  if (!FIELD_NAMES.includes(field)) return;
  const control = getControl(field);
  $(`#error-${field}`).textContent = '';
  control?.classList.remove('is-invalid');
  control?.setAttribute('aria-invalid', 'false');
};

/** Mengosongkan form, mengisi tanggal hari ini, dan kembali ke mode tambah. */
export const resetForm = () => {
  const form = getForm();
  form.reset();
  getControl('date').value = todayISO();
  clearFieldErrors();

  $('#form-title').textContent = 'Tambah Latihan';
  $('#submit-btn').textContent = 'Simpan Latihan';
  $('#cancel-edit-btn').hidden = true;
  form.closest('.form-card')?.classList.remove('is-editing');
};

/**
 * Mengisi form dengan data latihan untuk mode edit; `null` mengembalikan ke mode tambah.
 * @param {import('../data/state.js').Workout | null | undefined} workout
 */
export const setEditMode = (workout) => {
  if (!workout) {
    resetForm();
    return;
  }

  const { name, category, intensity, unit, date } = workout;
  getControl('name').value = name ?? '';
  getControl('category').value = category ?? '';
  getControl('intensity').value = intensity ?? '';
  getControl('unit').value = unit ?? 'set';
  getControl('date').value = date ?? todayISO();
  clearFieldErrors();

  $('#form-title').textContent = 'Edit Latihan';
  $('#submit-btn').textContent = 'Perbarui Latihan';
  $('#cancel-edit-btn').hidden = false;

  const card = getForm().closest('.form-card');
  card?.classList.add('is-editing');
  card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  getControl('name').focus({ preventScroll: true });
};

/* ---------- Loading & status ---------- */

/**
 * Menampilkan indikator loading serta mengunci form dan daftar selama proses async.
 * @param {boolean} isLoading
 * @param {string} [message=DEFAULT_LOADING_MESSAGE]
 */
export const setLoading = (isLoading, message = DEFAULT_LOADING_MESSAGE) => {
  $('#loading-indicator').hidden = !isLoading;
  $('#loading-text').textContent = message;
  $('#form-fieldset').disabled = isLoading;
  $('#workout-list').setAttribute('aria-busy', String(isLoading));
  if (isLoading) $('#status-message').hidden = true;
};

/**
 * Menampilkan pesan status sementara.
 * @param {string} message
 * @param {'success' | 'error'} [type='success']
 */
export const showStatus = (message, type = 'success') => {
  const statusEl = $('#status-message');
  statusEl.textContent = message;
  statusEl.className = `status status--${type}`;
  statusEl.hidden = false;

  clearTimeout(statusTimerId);
  statusTimerId = setTimeout(() => {
    statusEl.hidden = true;
  }, STATUS_TIMEOUT_MS);
};

/**
 * Menampilkan dialog konfirmasi hapus.
 * @param {string} workoutName
 * @returns {boolean}
 */
export const confirmDelete = (workoutName) =>
  window.confirm(`Hapus latihan "${workoutName}" dari log?`);

/* ---------- Daftar & ringkasan ---------- */

/**
 * Membuat elemen kartu untuk satu latihan.
 * @param {import('../data/state.js').Workout} workout
 * @param {boolean} isEditing
 * @returns {HTMLLIElement}
 */
const createWorkoutItem = (workout, isEditing) => {
  const { id, name, category, intensity, unit, date, calories } = workout;
  const schedule = SCHEDULE_TAGS[getScheduleStatus(date)];
  const caloriesText = Number.isFinite(calories) ? `${formatNumber(calories)} kkal` : '— kkal';

  // Seluruh teks dari input pengguna dimasukkan lewat textContent (via createElement).
  const head = createElement('div', { className: 'workout-head' }, [
    createElement('span', { className: 'badge', text: getCategoryLabel(category) }),
    createElement('h3', { className: 'workout-name', text: name }),
    createElement('span', { className: schedule.className, text: schedule.label }),
  ]);

  const meta = createElement('ul', { className: 'workout-meta' }, [
    createElement('li', { text: `📅 ${formatDate(date)}` }),
    createElement('li', { text: `🏋️ ${formatIntensity(intensity, unit)}` }),
    createElement('li', { text: `🔥 ${caloriesText}` }),
  ]);

  const actions = createElement('div', { className: 'workout-actions' }, [
    createElement('button', {
      className: 'btn btn--ghost btn--sm',
      text: 'Edit',
      attrs: { type: 'button', 'aria-label': `Edit ${name}` },
      dataset: { action: 'edit', id },
    }),
    createElement('button', {
      className: 'btn btn--danger btn--sm',
      text: 'Hapus',
      attrs: { type: 'button', 'aria-label': `Hapus ${name}` },
      dataset: { action: 'delete', id },
    }),
  ]);

  return createElement(
    'li',
    { className: `workout-item${isEditing ? ' is-editing' : ''}`, dataset: { id, category } },
    [createElement('div', {}, [head, meta]), actions],
  );
};

/**
 * Merender ulang daftar latihan, diurutkan dari tanggal terbaru.
 * @param {import('../data/state.js').Workout[]} [workouts=[]]
 * @param {{ editingId?: string | null }} [options]
 */
export const renderWorkoutList = (workouts = [], { editingId = null } = {}) => {
  const list = $('#workout-list');
  const safeList = Array.isArray(workouts) ? workouts : [];

  $('#empty-state').hidden = safeList.length > 0;

  // DocumentFragment: semua kartu disusun dulu, lalu dipasang ke DOM sekali saja.
  const fragment = document.createDocumentFragment();
  sortByDate(safeList, 'desc').forEach((workout) => {
    fragment.appendChild(createWorkoutItem(workout, workout.id === editingId));
  });
  list.replaceChildren(fragment);
};

/**
 * Memperbarui kartu ringkasan: total sesi, total kalori, dan jumlah latihan terjadwal.
 * @param {import('../data/state.js').Workout[]} [workouts=[]]
 */
export const renderSummary = (workouts = []) => {
  const safeList = Array.isArray(workouts) ? workouts : [];
  const totalCalories = safeList.reduce((sum, { calories }) => sum + (Number(calories) || 0), 0);
  const upcoming = safeList.filter(({ date }) => getScheduleStatus(date) === 'upcoming').length;

  $('#stat-total').textContent = formatNumber(safeList.length);
  $('#stat-calories').textContent = formatNumber(totalCalories);
  $('#stat-upcoming').textContent = formatNumber(upcoming);
};

/* ---------- Event listeners ---------- */

/**
 * Memasang listener submit form dan pembersih error per field saat diubah.
 * @param {(formData: ReturnType<typeof getFormData>) => void | Promise<void>} handler
 */
export const bindFormSubmit = (handler) => {
  const form = getForm();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    handler(getFormData());
  });

  const onFieldChange = ({ target }) => clearFieldError(target.name);
  form.addEventListener('input', onFieldChange);
  form.addEventListener('change', onFieldChange);
};

/**
 * Memasang listener tombol "Batal Edit".
 * @param {() => void} handler
 */
export const bindCancelEdit = (handler) => {
  $('#cancel-edit-btn').addEventListener('click', handler);
};

/**
 * Memasang listener tombol Edit/Hapus pada daftar latihan.
 * @param {{ onEdit: (id: string) => void, onDelete: (id: string) => void }} handlers
 */
export const bindListActions = ({ onEdit, onDelete }) => {
  const list = $('#workout-list');

  // Event delegation: satu listener di <ul> menangani tombol pada semua kartu, termasuk yang baru dirender.
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button || !list.contains(button)) return;
    if (list.getAttribute('aria-busy') === 'true') return;

    const { action, id } = button.dataset;
    if (action === 'edit') onEdit?.(id);
    if (action === 'delete') onDelete?.(id);
  });
};
