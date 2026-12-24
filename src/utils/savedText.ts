import type { Bookmark, QuranBookmark } from '../data/db'
import { loadCollection, loadHadithRecord, loadTranslation } from '../data/loader'
import { quranSurah } from '../services/reading'
import { hadithReadingUrl, quranReadingUrl } from '../services/readingPlace'
import type { DatasetMetadata, HadithRecord, Translation } from '../types/hadith'

type Translate = (text: string) => string
export type SavedItem = ({ kind: 'hadith' } & Bookmark) | ({ kind: 'quran' } & QuranBookmark)

// Copying one hadith and downloading many must carry the same words and credit.
export function hadithText(hadith: HadithRecord, displayNumber: string, language: string, t: Translate, translation?: Translation, metadata?: DatasetMetadata) {
  const matching = language === 'ur' ? translation?.raw : undefined
  const arabic = matching ? matching.hadeeth_ar : hadith.arabic
  const qualification = matching ? `\n\n${t('This Urdu text translates HadeethEnc’s matching narration; additional wording in the Riyad edition may differ.')}` : ''
  const credit = translation && metadata ? `\n\n${t('Translation source:')} ${metadata.sourceName}${metadata.version ? ` · ${metadata.version}` : ''}` : ''
  return `${arabic}${translation ? `\n\n${translation.text}` : ''}${qualification}${credit}\n\nRiyad as-Salihin · Chapter ${hadith.chapter}, hadith ${displayNumber} · source reference ${hadith.number} · ${hadith.sourceName ?? 'IslamHouse.com / IslamEnc.com'}`
}

async function savedHadith(item: Bookmark, language: string, t: Translate) {
  const record = await loadHadithRecord(item)
  let translation: Translation | undefined, metadata: DatasetMetadata | undefined, gap = ''
  if (language !== 'ar') {
    try {
      const collection = await loadCollection(item.collectionId)
      const chapter = collection.chapters.find(({ id }) => id === record.chapter)
      if (chapter && collection.languages.includes(language)) {
        const dataset = await loadTranslation(language, item.collectionId, chapter.file)
        const found = dataset.translations[record.id]
        if (found) { translation = { ...found, language }; metadata = dataset.metadata }
      }
      if (!translation) gap = `\n\n${t('No translation is available for this passage in this language.')}`
    } catch { gap = `\n\n${t('The translation could not be loaded.')}` }
  }
  return `${hadithText(record, record.chapterNumber ?? record.id, language, t, translation, metadata)}${gap}`
}

async function savedAyah(item: QuranBookmark, edition: string, t: Translate) {
  const dataset = await quranSurah(item.surah, edition || undefined)
  const ayah = dataset.result.find(({ aya }) => Number(aya) === item.ayah)
  if (!ayah) throw new Error('This ayah is not in the loaded surah.')
  const { edition: published, publisher } = dataset.metadata
  const reading = !edition ? '' : `\n\n${ayah.translation}${ayah.footnotes ? `\n\n${t('Translation notes')}\n${ayah.footnotes}` : ''}\n\n${t('Translation source:')} ${published.title} · ${published.version}`
  return `${ayah.arabic_text}${reading}\n\nQuran ${item.surah}:${item.ayah} · ${publisher}`
}

// The Quran edition is the one chosen on the Quran page; empty means its translation is off.
export async function savedPassagesText(items: SavedItem[], language: string, quranEdition: string, t: Translate, siteUrl: string) {
  const site = siteUrl.replace(/\/+$/, '')
  const blocks = await Promise.all(items.map(async (item) => {
    const link = `${site}${item.kind === 'hadith' ? hadithReadingUrl({ ...item, updatedAt: item.createdAt }) : quranReadingUrl(item.surah, item.ayah)}`
    // Never drop a saved passage silently: keep its place and say what is missing.
    const text = await (item.kind === 'hadith' ? savedHadith(item, language, t) : savedAyah(item, quranEdition, t))
      .catch(() => `${item.kind === 'hadith' ? `Riyad as-Salihin · ${item.hadithId}` : `Quran ${item.surah}:${item.ayah}`}\n\n${t('This passage could not be loaded. Open the link to read it.')}`)
    return `${text}\n${link}`
  }))
  return `${blocks.join('\n\n--------------------\n\n')}\n`
}
