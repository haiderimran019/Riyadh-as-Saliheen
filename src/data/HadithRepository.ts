import { DEFAULT_COLLECTION } from '../config'
import { selectDailyIndex } from '../utils/dailyHadith'
import { loadAllHadith, loadChapter, loadCollection, loadTranslation } from './loader'

export interface HadithDataAdapter {
  getCollection: typeof loadCollection
  getChapter: typeof loadChapter
  getTranslation: typeof loadTranslation
  getAllHadith: typeof loadAllHadith
  getDailyHadith: (date: Date) => Promise<Awaited<ReturnType<typeof loadAllHadith>>[number] | undefined>
}

export class HadeethEncJsonAdapter implements HadithDataAdapter {
  getCollection = loadCollection
  getChapter = loadChapter
  getTranslation = loadTranslation
  getAllHadith = loadAllHadith

  async getDailyHadith(date: Date) {
    const collection = await loadCollection(DEFAULT_COLLECTION)
    const recordIds = collection.recordIds ?? []
    const dailyId = recordIds[selectDailyIndex(recordIds.length, date)]
    const records = await loadAllHadith()
    const dailyRecord = dailyId ? records.find((record) => record.id === dailyId) : undefined
    return dailyRecord ?? records[selectDailyIndex(records.length, date)]
  }
}

export class HadithRepository {
  constructor(private readonly adapter: HadithDataAdapter) {}

  getCollection(id: string) { return this.adapter.getCollection(id) }
  getChapter(collectionId: string, file: string) { return this.adapter.getChapter(collectionId, file) }
  getTranslation(language: string, collectionId: string, file: string) { return this.adapter.getTranslation(language, collectionId, file) }
  getAllHadith() { return this.adapter.getAllHadith() }
  getDailyHadith(date: Date) { return this.adapter.getDailyHadith(date) }
}

export const hadithRepository = new HadithRepository(new HadeethEncJsonAdapter())
