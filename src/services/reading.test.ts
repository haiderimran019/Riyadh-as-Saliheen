import { afterEach,expect,test,vi } from 'vitest'

afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules()})

test('Pages Quran reads use imported data under the repository subpath',async()=>{
  vi.stubEnv('VITE_STATIC_READING','true');vi.stubEnv('VITE_DATA_MODE','real');vi.stubEnv('BASE_URL','/Riyadh-as-Saliheen/');vi.resetModules()
  const fetcher=vi.fn().mockResolvedValue({ok:true,json:async()=>({result:[]})});vi.stubGlobal('fetch',fetcher)
  const {quranIndex,quranSurah}=await import('./reading')
  await quranIndex();await quranSurah(114)
  expect(fetcher.mock.calls.map(x=>x[0])).toEqual(['/Riyadh-as-Saliheen/data-local/generated/quran/index.json','/Riyadh-as-Saliheen/data-local/generated/quran/114.json'])
  await expect(quranSurah(115)).rejects.toThrow('1 to 114');expect(fetcher).toHaveBeenCalledTimes(2)
})
