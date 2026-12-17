/**
 * Playback strategy:
 * 1) local cache hit → play file
 * 2) else stream remote URL immediately (COS supports Range), warm cache in background
 *
 * Poll currentTime because onTimeUpdate is flaky for local files.
 * Prefer calling play() in the user tap path once the controller is returned.
 */

type AudioHandlers = {
  onPlay?: () => void
  onPause?: () => void
  onStop?: () => void
  onEnded?: () => void
  onTimeUpdate?: (currentTime: number) => void
  onReady?: () => void
  onError?: (message: string) => void
  onProgress?: (pct: number) => void
}

export type SongAudioController = {
  play: () => void
  pause: () => void
  seek: (seconds: number) => void
  setVolume: (v: number) => void
  destroy: () => void
  get currentTime(): number
  get paused(): boolean
  get ready(): boolean
}

declare const wx: { env?: { USER_DATA_PATH?: string } }

function userDataRoot(): string {
  try {
    if (typeof wx !== 'undefined' && wx.env?.USER_DATA_PATH) return wx.env.USER_DATA_PATH
  } catch {
    /* ignore */
  }
  try {
    // @ts-expect-error uni env
    if (uni.env?.USER_DATA_PATH) return uni.env.USER_DATA_PATH as string
  } catch {
    /* ignore */
  }
  return ''
}

function applyGlobalAudioOptions() {
  try {
    const opts: Record<string, unknown> = {
      obeyMuteSwitch: false,
      speakerOn: true,
    }
    uni.setInnerAudioOption(opts as Parameters<typeof uni.setInnerAudioOption>[0])
  } catch {
    /* ignore */
  }
}

function hashUrl(url: string): string {
  let h = 2166136261
  for (let i = 0; i < url.length; i++) {
    h ^= url.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16)
}

function cachePathFor(url: string): string {
  const root = userDataRoot()
  if (!root) return ''
  return `${root}/aise_songs/song_${hashUrl(url)}.mp3`
}

function fileExists(path: string): boolean {
  if (!path) return false
  try {
    const fs = uni.getFileSystemManager()
    fs.accessSync(path)
    return true
  } catch {
    return false
  }
}

function ensureCacheDir(): void {
  const root = userDataRoot()
  if (!root) return
  const dir = `${root}/aise_songs`
  try {
    const fs = uni.getFileSystemManager()
    try {
      fs.accessSync(dir)
    } catch {
      fs.mkdirSync(dir, true)
    }
  } catch {
    /* ignore */
  }
}

function saveToCache(tempPath: string, cachePath: string): Promise<string> {
  if (!cachePath) return Promise.resolve(tempPath)
  ensureCacheDir()
  return new Promise((resolve) => {
    try {
      const fs = uni.getFileSystemManager()
      fs.copyFile({
        srcPath: tempPath,
        destPath: cachePath,
        success: () => resolve(cachePath),
        fail: () => resolve(tempPath),
      })
    } catch {
      resolve(tempPath)
    }
  })
}

function downloadToTemp(url: string, onProgress?: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const task = uni.downloadFile({
      url,
      timeout: 90000,
      success: (res) => {
        if (res.statusCode === 200 && res.tempFilePath) {
          resolve(res.tempFilePath)
          return
        }
        reject(new Error(`下载失败 HTTP ${res.statusCode || '?'}`))
      },
      fail: (e) => reject(new Error(e.errMsg || '音频下载失败')),
    })
    task?.onProgressUpdate?.((p) => {
      const pct = Math.max(0, Math.min(100, Math.round(p.progress || 0)))
      onProgress?.(pct)
    })
  })
}

function ensureMp3Path(tempPath: string): Promise<string> {
  if (/\.mp3$/i.test(tempPath)) return Promise.resolve(tempPath)
  return new Promise((resolve) => {
    try {
      const fs = uni.getFileSystemManager()
      const root = userDataRoot()
      if (!root) {
        resolve(tempPath)
        return
      }
      const dest = `${root}/aise_song_${Date.now()}.mp3`
      fs.copyFile({
        srcPath: tempPath,
        destPath: dest,
        success: () => resolve(dest),
        fail: () => resolve(tempPath),
      })
    } catch {
      resolve(tempPath)
    }
  })
}

/** Resolve local cached path or download+cache. */
async function resolveLocalAudio(
  remoteUrl: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const cached = cachePathFor(remoteUrl)
  if (cached && fileExists(cached)) {
    onProgress?.(100)
    return cached
  }

  const downloaded = await downloadToTemp(remoteUrl, onProgress)
  const asMp3 = await ensureMp3Path(downloaded)
  if (cached) {
    return saveToCache(asMp3, cached)
  }
  return asMp3
}

export async function createSongAudio(
  remoteUrl: string,
  handlers: AudioHandlers = {},
): Promise<SongAudioController> {
  if (!remoteUrl) throw new Error('音频地址为空')

  applyGlobalAudioOptions()
  handlers.onProgress?.(0)

  const cachedPath = cachePathFor(remoteUrl)
  const useCache = !!(cachedPath && fileExists(cachedPath))
  // 有缓存播本地；无缓存直接播远端（COS 可 Range），后台再落盘
  const initialSrc = useCache ? cachedPath : remoteUrl
  if (useCache) handlers.onProgress?.(100)
  else handlers.onProgress?.(15)

  const ctx = uni.createInnerAudioContext()
  ctx.volume = 1
  ctx.obeyMuteSwitch = false
  ctx.autoplay = false
  ctx.src = initialSrc

  let ready = false
  let destroyed = false
  let tickTimer: ReturnType<typeof setInterval> | null = null
  let lastEmitted = -1
  let downloadFallbackTried = false

  if (!useCache) {
    void resolveLocalAudio(remoteUrl, handlers.onProgress).catch(() => {
      /* 后台缓存失败不影响当前流式播放 */
    })
  }

  const emitTime = (force = false) => {
    if (destroyed) return
    const t = Number(ctx.currentTime || 0)
    if (!force && Math.abs(t - lastEmitted) < 0.05) return
    lastEmitted = t
    handlers.onTimeUpdate?.(t)
  }

  const stopTick = () => {
    if (tickTimer) {
      clearInterval(tickTimer)
      tickTimer = null
    }
  }

  const startTick = () => {
    stopTick()
    tickTimer = setInterval(() => emitTime(), 200)
    emitTime(true)
  }

  const markReady = () => {
    if (ready || destroyed) return
    ready = true
    handlers.onReady?.()
  }

  ctx.onCanplay(markReady)
  setTimeout(() => markReady(), 200)
  setTimeout(() => markReady(), 800)

  ctx.onPlay(() => {
    handlers.onPlay?.()
    startTick()
  })
  ctx.onPause(() => {
    handlers.onPause?.()
    stopTick()
    emitTime(true)
  })
  ctx.onStop(() => {
    handlers.onStop?.()
    stopTick()
  })
  ctx.onEnded(() => {
    handlers.onEnded?.()
    stopTick()
  })
  ctx.onTimeUpdate(() => emitTime())
  ctx.onError((err) => {
    const msg = err.errMsg || `播放错误 ${err.errCode ?? ''}`.trim()
    // 远端流失败时再退回「下完再播」
    if (!downloadFallbackTried && !useCache && remoteUrl) {
      downloadFallbackTried = true
      void resolveLocalAudio(remoteUrl, handlers.onProgress)
        .then((localPath) => {
          if (destroyed) return
          try {
            ctx.src = localPath
            markReady()
          } catch {
            stopTick()
            handlers.onError?.(msg)
          }
        })
        .catch(() => {
          stopTick()
          handlers.onError?.(msg)
        })
      return
    }
    stopTick()
    handlers.onError?.(msg)
  })

  return {
    play() {
      if (destroyed) return
      if (!ready) {
        markReady()
      }
      try {
        ctx.play()
      } catch {
        handlers.onError?.('播放失败')
      }
    },
    pause() {
      try {
        ctx.pause()
      } catch {
        /* ignore */
      }
      stopTick()
    },
    seek(seconds: number) {
      try {
        ctx.seek(Math.max(0, seconds))
        setTimeout(() => emitTime(true), 50)
        setTimeout(() => emitTime(true), 200)
      } catch {
        /* ignore */
      }
    },
    setVolume(v: number) {
      try {
        ctx.volume = Math.max(0, Math.min(1, v))
      } catch {
        /* ignore */
      }
    },
    destroy() {
      destroyed = true
      stopTick()
      try {
        ctx.stop()
        ctx.destroy()
      } catch {
        /* ignore */
      }
    },
    get currentTime() {
      return ctx.currentTime || 0
    },
    get paused() {
      return !!ctx.paused
    },
    get ready() {
      return ready
    },
  }
}
