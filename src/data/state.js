/**
 * state.js — Pengelola data latihan in-memory (array of objects).
 * Hanya berisi logika data; tidak menyentuh DOM.
 */

import { generateId } from '../utils/helpers.js';

/**
 * @typedef {Object} Workout
 * @property {string} id
 * @property {string} name
 * @property {'dada'|'punggung'|'kaki'|'lengan'|'kardio'} category
 * @property {number} intensity
 * @property {'set'|'repetisi'|'menit'} unit
 * @property {string} date        Format "YYYY-MM-DD".
 * @property {number} calories    Estimasi kalori terbakar (kkal).
 * @property {number} createdAt
 * @property {number} [updatedAt]
 */

/** @typedef {Omit<Workout, 'id' | 'createdAt' | 'updatedAt'>} WorkoutInput */

/** @type {Workout[]} Data awal (contoh). */
let workouts = [
  {
    id: 'seed-1',
    name: 'Bench Press',
    category: 'dada',
    intensity: 4,
    unit: 'set',
    date: '2026-12-01',
    calories: 36,
    createdAt: 1764547200000,
  },
  {
    id: 'seed-2',
    name: 'Jogging Pagi',
    category: 'kardio',
    intensity: 30,
    unit: 'menit',
    date: '2026-12-08',
    calories: 300,
    createdAt: 1764547200001,
  },
];

/**
 * Mengambil semua latihan.
 * @returns {Workout[]} Salinan array agar data asli tidak berubah dari luar modul.
 */
export const getAllWorkouts = () => [...workouts];

/**
 * Mencari satu latihan berdasarkan id.
 * @param {string} id
 * @returns {Workout | undefined}
 */
export const getWorkoutById = (id) => {
  const found = workouts.find((workout) => workout.id === id);
  return found ? { ...found } : undefined;
};

/**
 * Menambah latihan baru.
 * @param {WorkoutInput} workoutData Data form yang sudah divalidasi + `calories`.
 * @returns {Workout}
 */
export const addWorkout = (workoutData) => {
  const newWorkout = {
    id: generateId(),
    ...workoutData,
    createdAt: Date.now(),
  };
  workouts.push(newWorkout);
  return { ...newWorkout };
};

/**
 * Memperbarui latihan berdasarkan id.
 * @param {string} id
 * @param {Partial<WorkoutInput>} updates
 * @returns {Workout | null} `null` jika id tidak ditemukan.
 */
export const updateWorkout = (id, updates) => {
  const index = workouts.findIndex((workout) => workout.id === id);
  if (index === -1) return null;

  const current = workouts[index];
  // `id` & `createdAt` ditulis setelah `...updates` agar tidak bisa tertimpa.
  const updatedWorkout = {
    ...current,
    ...updates,
    id: current.id,
    createdAt: current.createdAt,
    updatedAt: Date.now(),
  };

  workouts = workouts.map((workout) => (workout.id === id ? updatedWorkout : workout));
  return { ...updatedWorkout };
};

/**
 * Menghapus latihan berdasarkan id.
 * @param {string} id
 * @returns {boolean} `true` jika ada data yang terhapus.
 */
export const deleteWorkout = (id) => {
  const previousLength = workouts.length;
  workouts = workouts.filter((workout) => workout.id !== id);
  return workouts.length < previousLength;
};
