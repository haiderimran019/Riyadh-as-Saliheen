import { describe, expect, it } from 'vitest'
import { selectDailyAyah, selectDailyIndex } from './dailyHadith'

describe('daily hadith selection', () => {
  it('moves to the next selection on each six-hour UTC boundary', () => {
    const before = new Date('2026-10-05T05:59:59.999Z')
    const after = new Date('2026-10-05T06:00:00.000Z')
    expect(selectDailyIndex(3, before)).not.toBe(selectDailyIndex(3, after))
    expect(selectDailyIndex(3, new Date('2026-10-05T11:59:59.999Z'))).toBe(selectDailyIndex(3, after))
  })

  it('stays inside the pool and reports an empty one', () => {
    expect(selectDailyIndex(1, new Date())).toBe(0)
    expect(selectDailyIndex(0, new Date())).toBe(-1)
  })

  it('selects a stable, locally bundled daily ayah by date', () => {
    const ayahs = [{ sura: 1, aya: 1 }, { sura: 2, aya: 286 }, { sura: 13, aya: 28 }]
    const dataset = { ayahs } as never
    const date = new Date(2026, 9, 5)
    expect(selectDailyAyah(dataset, date)).toEqual(selectDailyAyah(dataset, new Date(2026, 9, 5)))
    expect(ayahs).toContainEqual(selectDailyAyah(dataset, date))
  })

  it('rotates the offline ayah selection every six hours', () => {
    const ayahs = [{ sura: 1, aya: 1 }, { sura: 2, aya: 286 }, { sura: 13, aya: 28 }]
    const dataset = { ayahs } as never
    expect(selectDailyAyah(dataset, new Date('2026-10-05T05:59:59.999Z')))
      .not.toEqual(selectDailyAyah(dataset, new Date('2026-10-05T06:00:00.000Z')))
  })
})
