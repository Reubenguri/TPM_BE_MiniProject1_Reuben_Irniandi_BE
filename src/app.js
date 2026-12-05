/**
 * app.js — Entry point utama. Menghubungkan UI (render.js), data (state.js),
 * dan proses async (asyncSim.js).
 *
 * ✅ Diimplementasikan oleh: Reuben Irniandi.
 *
 * Pembagian peran:
 *   - state.js   → CRUD array (tanpa DOM)
 *   - render.js  → semua urusan DOM & addEventListener
 *   - asyncSim.js→ delay 1.5 detik + kalkulasi kalori (try...catch)
 *   - app.js     → "dirigen": memanggil fungsi-fungsi di atas sesuai urutan
 */

import {
  getAllWorkouts,
  getWorkoutById,
  addWorkout,
  updateWorkout,
  deleteWorkout,
} from './data/state.js';

import {
  bindFormSubmit,
  bindCancelEdit,
  bindListActions,
  renderWorkoutList,
  renderSummary,
  showFieldErrors,
  clearFieldErrors,
  setLoading,
  showStatus,
  setEditMode,
  resetForm,
  confirmDelete,
} from './ui/render.js';

import { validateWorkout } from './utils/helpers.js';
import { simulateCalorieCalcAndSave } from './utils/asyncSim.js';

/**
 * ID latihan yang sedang diedit. `null` berarti form dalam mode "Tambah".
 * @type {string | null}
 */
let editingId = null;

/**
 * Menggambar ulang list + ringkasan dari data terbaru di state.
 * Dipanggil setiap kali data berubah (tambah / edit / hapus).
 */
const refreshUI = () => {
  const workouts = getAllWorkouts();
  renderWorkoutList(workouts, { editingId });
  renderSummary(workouts);
};

/**
 * Handler submit form (Tambah & Edit memakai handler yang sama).
 * @param {{ name: string, category: string, intensity: number | '', unit: string, date: string }} formData
 */
const handleSubmit = async (formData) => {
  // 1. Validasi; jika ada error, tampilkan dan hentikan proses (early return).
  const { isValid, errors } = validateWorkout(formData);
  if (!isValid) {
    showFieldErrors(errors);
    return;
  }

  // 2. Bersihkan error lama dan tampilkan indikator loading.
  clearFieldErrors();
  setLoading(true);

  // 3. Proses async: try (sukses), catch (gagal), finally (selalu dijalankan).
  try {
    const savedData = await simulateCalorieCalcAndSave(formData);
    if (editingId) {
      updateWorkout(editingId, savedData);
      showStatus(`Latihan diperbarui. Kalori: ${savedData.calories}`, 'success');
    } else {
      addWorkout(savedData);
      showStatus(`Latihan ditambahkan. Kalori: ${savedData.calories}`, 'success');
    }
    // Keluar dari mode edit, kosongkan form, dan render ulang.
    editingId = null;
    resetForm();
    refreshUI();
  } catch (error) {
    // Form sengaja tidak direset agar pengguna bisa langsung mencoba lagi.
    showStatus(`Gagal menyimpan: ${error.message}`, 'error');
  } finally {
    setLoading(false);
  }
};

/**
 * Dipanggil saat tombol "Edit" pada sebuah kartu diklik.
 * @param {string} id
 */
const handleEdit = (id) => {
  const workout = getWorkoutById(id);
  if (!workout) return;
  editingId = id;
  setEditMode(workout);
  // Render ulang agar kartu yang sedang diedit ter-highlight.
  refreshUI();
};

/**
 * Dipanggil saat tombol "Hapus" pada sebuah kartu diklik.
 * @param {string} id
 */
const handleDelete = (id) => {
  const workout = getWorkoutById(id);
  if (!workout) return;
  if (!confirmDelete(workout.name)) return;

  deleteWorkout(id);

  // Jika latihan yang dihapus sedang diedit, keluar dari mode edit.
  if (id === editingId) {
    editingId = null;
    resetForm();
  }

  showStatus('Latihan sudah dihapus.', 'success');
  refreshUI();
};

/** Dipanggil saat tombol "Batal Edit" diklik. */
const handleCancelEdit = () => {
  editingId = null;
  resetForm();
  refreshUI();
};

/** Inisialisasi aplikasi — dijalankan sekali saat halaman dimuat. */
const init = () => {
  // Form kosong + tanggal hari ini.
  resetForm();

  // Pasang event listener. Handler dikirim TANPA "()" karena baru dijalankan saat event terjadi.
  bindFormSubmit(handleSubmit);
  bindCancelEdit(handleCancelEdit);
  bindListActions({ onEdit: handleEdit, onDelete: handleDelete });

  // Tampilkan data awal.
  refreshUI();
};

init();
