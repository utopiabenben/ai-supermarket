/** 儿童英语跟读 TTS：优先清晰美式女声，避免奇怪音色 */

let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null
let cachedVoice: SpeechSynthesisVoice | null | undefined

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!('speechSynthesis' in window)) return Promise.resolve([])
  if (voicesReady) return voicesReady

  voicesReady = new Promise((resolve) => {
    const read = () => window.speechSynthesis.getVoices()
    const now = read()
    if (now.length) {
      resolve(now)
      return
    }
    const done = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', done)
      resolve(read())
    }
    window.speechSynthesis.addEventListener('voiceschanged', done)
    window.setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', done)
      resolve(read())
    }, 800)
  })
  return voicesReady
}

/** 预热：进入听/读页时可先调一次 */
export function warmUpTts() {
  void loadVoices().then((voices) => {
    cachedVoice = preferEnglishVoice(voices)
  })
  if ('speechSynthesis' in window) window.speechSynthesis.getVoices()
}

function scoreVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase()
  const lang = (v.lang || '').toLowerCase()
  let score = 0

  // 必须是英语；中文系统声念英文会非常怪
  if (!lang.startsWith('en')) score -= 100
  if (lang === 'en-us') score += 18
  if (lang === 'en-gb') score += 8
  if (lang === 'en-au') score += 4

  // macOS / iOS 较自然的女声
  if (/^samantha\b/.test(name)) score += 50
  if (/^karen\b|^moira\b|^fiona\b|^tessa\b|^serena\b|^veena\b/.test(name)) score += 42
  // Chrome Google 声
  if (/google us english/.test(name) && /female|us english$/.test(name)) score += 46
  if (/google uk english female/.test(name)) score += 40
  // Windows
  if (/microsoft (aria|jenny|sara|zira|michelle)/.test(name)) score += 38
  if (/neural|natural|enhanced|premium/.test(name)) score += 12
  if (/female|woman/.test(name)) score += 6

  // 明确避开奇怪/特效/低质量声
  if (
    /compact|eloquence|novelty|whisper|bad news|good news|bubbles|bells|boing|cellos|zarvox|trinoids|albert|bahh|deranged|hysterical|princess|ralph|bruce|fred|pipe organ|superstar|ting-ting|sin-ji|mei-jia|tingting|sinji/i.test(
      name,
    )
  ) {
    score -= 80
  }
  // 男声、机器人感相对不适合儿童跟读默认
  if (/\b(daniel|alex|tom|david|mark|guy|ryan|ravi|aaron|nathan|jorge)\b/.test(name)) score -= 12
  if (v.localService && lang.startsWith('en')) score += 4

  return score
}

export function preferEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang || '') || /^en$/i.test(v.lang || ''))
  const pool = en.length ? en : voices.filter((v) => /english/i.test(v.name))
  if (!pool.length) return null
  return [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null
}

export type SpeakEnglishOptions = {
  rate?: number
  pitch?: number
  onStart?: () => void
  onEnd?: () => void
}

/** 朗读英文短句；返回 cancel 函数 */
export function speakEnglish(text: string, opts: SpeakEnglishOptions = {}): () => void {
  const cleaned = (text || '').trim()
  if (!cleaned || !('speechSynthesis' in window)) {
    opts.onEnd?.()
    return () => {}
  }

  let cancelled = false
  let utterance: SpeechSynthesisUtterance | null = null

  void (async () => {
    const voices = await loadVoices()
    if (cancelled) return

    // Chrome：cancel 后立刻 speak 会吞音，先清队列再短等
    window.speechSynthesis.cancel()
    await new Promise((r) => window.setTimeout(r, 60))
    if (cancelled) return

    utterance = new SpeechSynthesisUtterance(cleaned)
    utterance.lang = 'en-US'
    // 正常语速略慢即可；过高 pitch 会发飘发怪
    utterance.rate = opts.rate ?? 0.92
    utterance.pitch = opts.pitch ?? 1
    utterance.volume = 1

    const voice = cachedVoice === undefined ? preferEnglishVoice(voices) : cachedVoice
    cachedVoice = voice
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang || 'en-US'
    }

    utterance.onstart = () => {
      if (!cancelled) opts.onStart?.()
    }
    const finish = () => {
      if (!cancelled) opts.onEnd?.()
    }
    utterance.onend = finish
    utterance.onerror = finish

    window.speechSynthesis.speak(utterance)

    // 部分 Chrome 会卡住 paused 状态
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
    }
  })()

  return () => {
    cancelled = true
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* ignore */
    }
    opts.onEnd?.()
  }
}
