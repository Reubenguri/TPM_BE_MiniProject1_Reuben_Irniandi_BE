/**
 * app.js — Entry point aplikasi.
 * Menghubungkan UI (render.js), data (state.js), dan proses async (asyncSim.js).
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

import { formatNumber, validateWorkout } from './utils/helpers.js';
import { simulateCalorieCalcAndSave } from './utils/asyncSim.js';

/** @type {string | null} ID latihan yang sedang diedit; `null` = mode tambah. */
let editingId = null;

/** Merender ulang daftar latihan dan ringkasan dari state terbaru. */
const refreshUI = () => {
  const workouts = getAllWorkouts();
  renderWorkoutList(workouts, { editingId });
  renderSummary(workouts);
};

/** Mengembalikan form ke mode tambah. */
const exitEditMode = () => {
  editingId = null;
  resetForm();
};

/**
 * Menangani submit form untuk mode tambah maupun edit.
 * @param {{ name: string, category: string, intensity: number | '', unit: string, date: string }} formData
 */
const handleSubmit = async (formData) => {
  const { isValid, errors } = validateWorkout(formData);
  if (!isValid) {
    showFieldErrors(errors);
    return;
  }

  clearFieldErrors();
  setLoading(true);

  try {
    const savedData = await simulateCalorieCalcAndSave(formData);
    const action = editingId ? 'diperbarui' : 'ditambahkan';

    if (editingId) {
      updateWorkout(editingId, savedData);
    } else {
      addWorkout(savedData);
    }

    showStatus(`Latihan ${action}. Estimasi kalori: ${formatNumber(savedData.calories)} kkal`, 'success');
    exitEditMode();
    refreshUI();
  } catch (error) {
    // Form tidak direset agar pengguna bisa langsung mencoba lagi.
    showStatus(`Gagal menyimpan: ${error.message}`, 'error');
  } finally {
    setLoading(false);
  }
};

/**
 * Memuat data latihan ke form untuk diedit.
 * @param {string} id
 */
const handleEdit = (id) => {
  const workout = getWorkoutById(id);
  if (!workout) return;

  editingId = id;
  setEditMode(workout);
  refreshUI();
};

/**
 * Menghapus latihan setelah konfirmasi pengguna.
 * @param {string} id
 */
const handleDelete = (id) => {
  const workout = getWorkoutById(id);
  if (!workout || !confirmDelete(workout.name)) return;

  deleteWorkout(id);
  if (id === editingId) exitEditMode();

  showStatus('Latihan sudah dihapus.', 'success');
  refreshUI();
};

/** Membatalkan mode edit. */
const handleCancelEdit = () => {
  exitEditMode();
  refreshUI();
};

/** Inisialisasi form, event listener, dan tampilan awal. */
const init = () => {
  resetForm();
  bindFormSubmit(handleSubmit);
  bindCancelEdit(handleCancelEdit);
  bindListActions({ onEdit: handleEdit, onDelete: handleDelete });
  refreshUI();
};

init();
