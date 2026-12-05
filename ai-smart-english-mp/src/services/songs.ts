// Bundled catalog works offline for metadata (mp `uni.request` cannot fetch
// relative paths, so this must be a compile-time import, not a runtime request).
import bundledCatalog from '@/static/songs/catalog-01-30.json'

export type SongCatalogItem = {
  id: string
  titleEn: string
  titleZh: string
  badge: string
  cover: string
  audio: string
  page: string
  lyricCount?: number
}

export type SongCatalog = {
  version: number
  count: number
  items: SongCatalogItem[]
}

export type SongLyricLine = {
  en: string
  zh?: string
  keys?: string[]
}

export type SongVocabItem = {
  en: string
  ipa?: string
  zh?: string
}

export type SongPhraseGroup = {
  group: string
  items: Array<{ en: string; zh?: string }>
}

export type SongTimelineItem = {
  start: number
  end?: number | null
}

export type SongContent = {
  meta: Record<string, unknown>
  lyrics: SongLyricLine[]
  timeline: SongTimelineItem[]
  vocab: SongVocabItem[]
  phrases: SongPhraseGroup[]
}

function songBase() {
  return (
    import.meta.env.VITE_SONG_BASE_URL ||
    'https://song.sharedao.site'
  ).replace(/\/$/, '')
}

export function songAssetUrl(path: string) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${songBase()}${path.startsWith('/') ? path : `/${path}`}`
}

const CATALOG_TTL_MS = 10 * 60 * 1000

let cached: SongCatalog | null = null
let cachedAt = 0
let inflight: Promise<SongCatalog> | null = null

export async function loadSongCatalog(): Promise<SongCatalog> {
  if (cached && Date.now() - cachedAt < CATALOG_TTL_MS) return cached
  if (inflight) return inflight

  if (bundledCatalog?.items?.length) {
    cached = bundledCatalog as SongCatalog
    cachedAt = Date.now()
    return cached
  }

  inflight = new Promise<SongCatalog>((resolve, reject) => {
    uni.request({
      url: `${songBase()}/api/catalog`,
      timeout: 10000,
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
          cached = res.data as SongCatalog
          cachedAt = Date.now()
          resolve(cached)
        } else reject(new Error(`catalog ${res.statusCode}`))
      },
      fail: (e) => reject(new Error(e.errMsg || 'catalog fail')),
    })
  }).finally(() => {
    inflight = null
  })
  return inflight
}

export async function loadSongContent(id: string): Promise<SongContent> {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${songBase()}/songs/${encodeURIComponent(id)}/content.json`,
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
          const raw = res.data as Partial<SongContent>
          resolve({
            meta: (raw.meta || {}) as Record<string, unknown>,
            lyrics: raw.lyrics || [],
            timeline: raw.timeline || [],
            vocab: raw.vocab || [],
            phrases: raw.phrases || [],
          })
        } else reject(new Error(`content ${res.statusCode}`))
      },
      fail: (e) => reject(new Error(e.errMsg || 'content fail')),
    })
  })
}

/** Split lyric into display tokens; mark key words. */
export function tokenizeLyric(en: string, keys: string[] = []) {
  const keySet = new Set(keys.map((k) => k.toLowerCase()))
  const parts: Array<{ text: string; key: boolean; word: boolean }> = []
  const re = /([A-Za-z']+)|([^A-Za-z']+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(en))) {
    if (m[1]) {
      parts.push({
        text: m[1],
        key: keySet.has(m[1].toLowerCase()),
        word: true,
      })
    } else if (m[2]) {
      parts.push({ text: m[2], key: false, word: false })
    }
  }
  return parts
}

/** Approximate per-word timing inside a sentence window (karaoke-style). */
export function approxWordTimeline(
  en: string,
  start: number,
  end: number,
): Array<{ text: string; t: number; e: number }> {
  const words = en.match(/[A-Za-z']+/g) || []
  if (!words.length) return []
  const span = Math.max(0.4, (end || start + 4) - start)
  const step = span / words.length
  return words.map((text, i) => ({
    text,
    t: start + i * step,
    e: start + (i + 1) * step,
  }))
}

export type WorksheetSection = 'vocab' | 'phrases' | 'blanks'

export function worksheetPdfUrl(
  songId: string,
  sections: WorksheetSection[] = ['vocab', 'phrases', 'blanks'],
) {
  const qs = encodeURIComponent(sections.join(','))
  return `${songBase()}/api/songs/${encodeURIComponent(songId)}/worksheet.pdf?sections=${qs}`
}

/** Download practice PDF and open system preview (share / print from there). */
export async function openWorksheetPdf(
  songId: string,
  sections: WorksheetSection[] = ['vocab', 'phrases', 'blanks'],
): Promise<void> {
  if (!sections.length) throw new Error('请至少选择一项内容')
  const url = worksheetPdfUrl(songId, sections)
  const filePath = await new Promise<string>((resolve, reject) => {
    uni.downloadFile({
      url,
      timeout: 30000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300 && res.tempFilePath) {
          resolve(res.tempFilePath)
        } else reject(new Error(`下载失败 HTTP ${res.statusCode}`))
      },
      fail: (e) => reject(new Error(e.errMsg || '下载失败')),
    })
  })
  await new Promise<void>((resolve, reject) => {
    uni.openDocument({
      filePath,
      fileType: 'pdf',
      showMenu: true,
      success: () => resolve(),
      fail: (e) => reject(new Error(e.errMsg || '无法打开 PDF')),
    })
  })
}
