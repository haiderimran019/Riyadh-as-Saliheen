import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { savedPassagesText, type SavedItem } from './savedText'

const load = vi.hoisted(() => ({ record: vi.fn(), collection: vi.fn(), translation: vi.fn(), surah: vi.fn() }))
vi.mock('../data/loader', () => ({ loadHadithRecord: load.record, loadCollection: load.collection, loadTranslation: load.translation }))
vi.mock('../services/reading', () => ({ quranSurah: load.surah }))

const same = (text: string) => text
const hadith: SavedItem = { kind: 'hadith', hadithId: '7-2', collectionId: 'riyad-as-salihin', chapterId: '2', createdAt: 1 }
const ayah: SavedItem = { kind: 'quran', id: '1:2', surah: 1, ayah: 2, createdAt: 2 }

beforeEach(() => {
  load.record.mockResolvedValue({ id: '7-2', chapter: '2', chapterNumber: '3', number: '7', arabic: ' نَصٌّ  أصلي ', sourceName: 'Source', grades: [], references: [] })
  load.collection.mockResolvedValue({ languages: ['en', 'ur'], chapters: [{ id: '2', file: 'chapters/chapter-2.json' }] })
  load.translation.mockResolvedValue({ metadata: { sourceName: 'Publisher', version: '1' }, translations: { '7-2': { text: 'Source  wording.' } } })
  load.surah.mockResolvedValue({ metadata: { publisher: 'QuranEnc.com', edition: { title: 'Edition', version: '1.1' } }, result: [{ aya: '2', arabic_text: 'آية', translation: 'Meaning[1]', footnotes: '[1] Note' }] })
})
afterEach(() => vi.resetAllMocks())

test('keeps source wording, notes, credits and a working link for each passage', async () => {
  const text = await savedPassagesText([ayah, hadith], 'en', 'english_saheeh', same, 'https://example.test/app/')
  expect(load.surah).toHaveBeenCalledWith(1, 'english_saheeh')
  expect(text.indexOf('Quran 1:2')).toBeLessThan(text.indexOf('source reference 7'))
  for (const part of ['آية', 'Meaning[1]', '[1] Note', 'Edition · 1.1', ' نَصٌّ  أصلي ', 'Source  wording.', 'Publisher · 1', 'Chapter 2, hadith 3', 'https://example.test/app/quran/1?ayah=2#ayah-2', 'https://example.test/app/collection/riyad-as-salihin/chapter/2?hadith=7-2#7-2']) expect(text).toContain(part)
})

test('says so when a translation or a passage is missing', async () => {
  load.translation.mockResolvedValue({ metadata: {}, translations: {} })
  expect(await savedPassagesText([hadith], 'en', 'english_saheeh', same, 'https://example.test')).toContain('No translation is available')
  load.translation.mockRejectedValue(new Error('offline'))
  expect(await savedPassagesText([hadith], 'en', 'english_saheeh', same, 'https://example.test')).toContain('The translation could not be loaded.')
  load.record.mockRejectedValue(new Error('offline')); load.surah.mockRejectedValue(new Error('offline'))
  const text = await savedPassagesText([hadith, ayah], 'en', 'english_saheeh', same, 'https://example.test')
  expect(text.match(/This passage could not be loaded/g)).toHaveLength(2)
})

test('uses the matching Arabic and its note for partial Urdu, and Arabic alone when translations are off', async () => {
  load.translation.mockResolvedValue({ metadata: { sourceName: 'HadeethEnc' }, translations: { '7-2': { text: 'ترجمہ', raw: { hadeeth_ar: 'مطابق' } } } })
  const urdu = await savedPassagesText([hadith], 'ur', 'urdu_junagarhi', same, 'https://example.test')
  expect(urdu.startsWith('مطابق\n\nترجمہ')).toBe(true); expect(urdu).toContain('matching narration')
  const arabic = await savedPassagesText([hadith, ayah], 'ar', '', same, 'https://example.test')
  expect(arabic).not.toContain('Meaning'); expect(arabic).not.toContain('No translation')
})
