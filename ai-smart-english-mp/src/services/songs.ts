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

function songBase() {
  const meta = import.meta as ImportMeta & {
    env?: Record<string, string | undefined>
  }
  return (
    meta.env?.VITE_SONG_BASE_URL ||
    'http://127.0.0.1:8790'
  ).replace(/\/$/, '')
}

export function songAssetUrl(path: string) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${songBase()}${path.startsWith('/') ? path : `/${path}`}`
}

let cached: SongCatalog | null = null

export async function loadSongCatalog(): Promise<SongCatalog> {
  if (cached) return cached
  // Prefer bundled static catalog (works offline for metadata)
  const bundled = await new Promise<SongCatalog | null>((resolve) => {
    uni.request({
      url: '/static/songs/catalog-01-30.json',
      success: (res) => {
        if (res.statusCode === 200 && res.data) {
          resolve(res.data as SongCatalog)
        } else resolve(null)
      },
      fail: () => resolve(null),
    })
  })
  if (bundled?.items?.length) {
    cached = bundled
    return bundled
  }

  // Fallback: live song-factory API
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${songBase()}/api/catalog`,
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
          cached = res.data as SongCatalog
          resolve(cached)
        } else reject(new Error(`catalog ${res.statusCode}`))
      },
      fail: (e) => reject(new Error(e.errMsg || 'catalog fail')),
    })
  })
}

export async function loadSongContent(id: string): Promise<{
  meta: Record<string, unknown>
  lyrics: Array<{ en: string; zh?: string }>
  timeline: Array<{ start: number; end?: number | null }>
}> {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${songBase()}/songs/${encodeURIComponent(id)}/content.json`,
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
          resolve(res.data as {
            meta: Record<string, unknown>
            lyrics: Array<{ en: string; zh?: string }>
            timeline: Array<{ start: number; end?: number | null }>
          })
        } else reject(new Error(`content ${res.statusCode}`))
      },
      fail: (e) => reject(new Error(e.errMsg || 'content fail')),
    })
  })
}
