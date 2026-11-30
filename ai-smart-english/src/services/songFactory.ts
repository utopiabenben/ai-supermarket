/** 歌曲工厂 API（经 Vite 代理 /sf → Flask :8790） */

export type SongFactoryItem = {
  id: string
  titleEn?: string
  titleZh?: string
  badge?: string
  url: string
  coverUrl?: string
  audioUrl?: string
  createdAt?: string
  sourcePack?: string
}

export type SongFactoryHealth = {
  ok: boolean
  songs: number
}

const BASE = '/sf'

export function songPageUrl(id: string) {
  return `${BASE}/songs/${encodeURIComponent(id)}/`
}

export function songAdminUrl() {
  return `${BASE}/admin/`
}

export async function fetchSongHealth(signal?: AbortSignal): Promise<SongFactoryHealth> {
  const res = await fetch(`${BASE}/api/health`, { signal, cache: 'no-store' })
  if (!res.ok) throw new Error(`歌曲工厂未启动（HTTP ${res.status}）`)
  return res.json()
}

export async function fetchSongList(signal?: AbortSignal): Promise<SongFactoryItem[]> {
  const res = await fetch(`${BASE}/api/songs`, { signal, cache: 'no-store' })
  if (!res.ok) throw new Error(`无法拉取歌曲列表（HTTP ${res.status}）`)
  const data = await res.json()
  return (data.items || []) as SongFactoryItem[]
}
