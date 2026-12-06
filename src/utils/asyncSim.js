/**
 * asyncSim.js — Simulasi proses server (kalkulasi kalori & penyimpanan)
 * menggunakan Promise, setTimeout, async/await, dan try...catch.
 */

import { estimateCalories } from './helpers.js';

/** Durasi simulasi request ke server (ms). */
export const SIMULATED_DELAY_MS = 1500;

/** Peluang simulasi gagal (0–1). Set ke 1 untuk menguji alur error. */
export const FAILURE_RATE = 0.1;

/**
 * Menunda eksekusi selama `ms` milidetik.
 * @param {number} ms
 * @returns {Promise<void>}
 */
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Mensimulasikan kalkulasi kalori dan penyimpanan ke server.
 * @param {{ name: string, category: string, intensity: number, unit: string, date: string }} workoutData
 * @returns {Promise<object>} Data latihan beserta field `calories`.
 * @throws {Error} Jika simulasi server gagal.
 */
export const simulateCalorieCalcAndSave = async (workoutData) => {
  try {
    await delay(SIMULATED_DELAY_MS);

    if (Math.random() < FAILURE_RATE) {
      throw new Error('Server sedang sibuk, coba lagi.');
    }

    const calories = estimateCalories(workoutData);
    return { ...workoutData, calories };
  } catch (error) {
    // Dilempar ulang agar pemanggil (app.js) dapat menampilkan pesan gagal ke pengguna.
    console.error('Simulasi gagal:', error);
    throw error;
  }
};
