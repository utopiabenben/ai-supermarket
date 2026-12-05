/**
 * Proven WeChat path for this project:
 * download remote mp3 → play local temp file.
 * Poll currentTime because onTimeUpdate is flaky for local files.
 *
 * Important: call controller.play() inside the user tap handler only after
 * download finished (audioReady). Do not play() after an await in the tap path.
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
      const root =
        (typeof wx !== 'undefined' && wx.env && wx.env.USER_DATA_PATH) ||
        // @ts-expect-error uni env
        uni.env?.USER_DATA_PATH ||
        ''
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

declare const wx: { env?: { USER_DATA_PATH?: string } }

export async function createSongAudio(
  remoteUrl: string,
  handlers: AudioHandlers = {},
): Promise<SongAudioController> {
  if (!remoteUrl) throw new Error('音频地址为空')

  applyGlobalAudioOptions()
  handlers.onProgress?.(0)

  const downloaded = await downloadToTemp(remoteUrl, handlers.onProgress)
  handlers.onProgress?.(100)
  const localPath = await ensureMp3Path(downloaded)

  const ctx = uni.createInnerAudioContext()
  ctx.volume = 1
  ctx.obeyMuteSwitch = false
  ctx.autoplay = false
  ctx.src = localPath

  let ready = false
  let destroyed = false
  let tickTimer: ReturnType<typeof setInterval> | null = null
  let lastEmitted = -1
  let remoteFallbackTried = false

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
  setTimeout(() => markReady(), 300)
  setTimeout(() => markReady(), 1000)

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
    // One fallback to remote URL if local path fails.
    if (!remoteFallbackTried && remoteUrl) {
      remoteFallbackTried = true
      try {
        ctx.src = remoteUrl
        markReady()
        return
      } catch {
        /* fall through */
      }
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
