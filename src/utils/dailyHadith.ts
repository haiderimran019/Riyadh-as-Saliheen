import type { DailyQuranDataset } from '../types/hadith'

const DAILY_ROTATION_MS = 6 * 60 * 60 * 1000

export function selectDailyIndex(length: number, date: Date) {
  if (length <= 0) return -1
  const window = Math.floor(date.getTime() / DAILY_ROTATION_MS)
  return ((window % length) + length) % length
}

export function selectDailyAyah(dataset: DailyQuranDataset, date: Date) {
  return dataset.ayahs[selectDailyIndex(dataset.ayahs.length, date)]
}
