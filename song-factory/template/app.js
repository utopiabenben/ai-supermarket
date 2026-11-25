/* Family Makes Me Happy — 增强学习页
 * 跟曲字幕：标准 LRC 时间轴（Whisper 词级对齐），做法对齐 GitHub rabbit-lyrics / js-lyrics
 * 下方歌词：词汇跟读，不跟曲滚动
 */

let LYRICS = []
let SUNG = []
let SONG_META = {}

function calibKey() {
  return "song_calib_" + (SONG_META.id || "default")
}

const audio = document.getElementById('song')
const backing = document.getElementById('backing')
const playBtn = document.getElementById('playBtn')
const timeLabel = document.getElementById('timeLabel')
const progressBar = document.getElementById('progressBar')
const lyricsBox = document.getElementById('lyrics')
const nowEn = document.getElementById('nowEn')
const nowZh = document.getElementById('nowZh')
const nowIdx = document.getElementById('nowIdx')
const modeLabel = document.getElementById('modeLabel')
const calVal = document.getElementById('calVal')
const speedSelect = document.getElementById('speedSelect')
const shareUrlInput = document.getElementById('shareUrl')
const dubStatus = document.getElementById('dubStatus')
const dubAudio = document.getElementById('dubAudio')

let calib = 0
let sungCur = -1
let wordCur = -1
let mode = 'idle' // idle | song | read
let reading = false
let readTimer = null
let rafId = 0
let mediaRecorder = null
let dubChunks = []
let dubBlob = null
let dubStream = null
let dubbing = false
let dubExporting = false
let dubRate = 1

function fmt(s) {
  if (!isFinite(s) || s < 0) s = 0
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

/** 配音时用伴奏时钟，听原曲时用原曲时钟 */
function clock() {
  return dubbing && backing ? backing : audio
}

function isDubRecording() {
  return !!(mediaRecorder && mediaRecorder.state === 'recording')
}

/** 二分：最后一个 time+calib <= t 的句子（js-lyrics / highlit 同款） */
function findSungIndex(t) {
  const x = t - calib
  let lo = 0
  let hi = SUNG.length - 1
  let found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (SUNG[mid].time <= x) {
      found = mid
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }
  return found
}

function showIdleCaption() {
  sungCur = -1
  wordCur = -1
  modeLabel.textContent = '待机'
  nowEn.textContent = '待播放'
  nowZh.textContent = '点右下角播放开始跟唱'
  nowIdx.textContent = `0 / ${SUNG.length}`
  clearReadHighlight()
}

function renderCaptionWords(L) {
  nowEn.innerHTML = ''
  const words = L.words || []
  if (!words.length) {
    nowEn.textContent = L.en
    return
  }
  words.forEach((w, wi) => {
    const span = document.createElement('span')
    span.className = 'kw'
    span.dataset.wi = String(wi)
    span.textContent = w.text
    nowEn.appendChild(span)
    if (wi < words.length - 1) nowEn.appendChild(document.createTextNode(' '))
  })
}

/** 当前句内：唱到哪个词就高亮哪个词 */
function findWordIndex(line, t) {
  const words = line?.words
  if (!words?.length) return -1
  const x = t - calib
  let found = -1
  for (let i = 0; i < words.length; i++) {
    if (words[i].t <= x) found = i
    else break
  }
  return found
}

function highlightCaptionWord(wi) {
  const nodes = nowEn.querySelectorAll('.kw')
  nodes.forEach((el, i) => {
    el.classList.toggle('on', i === wi)
    el.classList.toggle('done', wi >= 0 && i < wi)
  })
  const active = nowEn.querySelector('.kw.on')
  if (active && typeof active.scrollIntoView === 'function') {
    active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }
}

/** 底部跟读区：尽量对齐当前唱词句，并高亮同词 */
function syncLyricsFocus(lineIdx, wordIdx) {
  if (mode !== 'song' || reading) return
  const L = SUNG[lineIdx]
  if (!L) {
    clearReadHighlight()
    return
  }
  const norm = (s) =>
    (s || '')
      .toLowerCase()
      .replace(/[^a-z'\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const target = norm(L.en)
  let best = -1
  let bestScore = 0
  LYRICS.forEach((row, i) => {
    const a = norm(row.en)
    if (!a || !target) return
    let score = 0
    if (a === target) score = 100
    else if (a.includes(target.slice(0, 18)) || target.includes(a.slice(0, 18))) score = 70
    else {
      const aw = a.split(' ').filter(Boolean)
      const tw = target.split(' ').filter(Boolean)
      const hit = tw.filter((w) => aw.includes(w)).length
      score = (hit / Math.max(tw.length, 1)) * 50
    }
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  })
  lyricsBox.querySelectorAll('.word.sing').forEach((n) => n.classList.remove('sing'))
  if (best < 0 || bestScore < 35) return
  highlightReadLine(best)
  const row = lyricsBox.querySelector(`.line[data-idx="${best}"]`)
  if (!row || wordIdx < 0) return
  const buttons = [...row.querySelectorAll('.word')]
  const curText = norm(L.words?.[wordIdx]?.text || '').replace(/\s+/g, '')
  // 优先按序号对齐；同词重复时再按文本兜底
  let hit = -1
  if (wordIdx < buttons.length && norm(buttons[wordIdx].textContent).replace(/\s+/g, '') === curText) {
    hit = wordIdx
  } else {
    hit = buttons.findIndex((btn) => norm(btn.textContent).replace(/\s+/g, '') === curText)
  }
  buttons.forEach((btn, bi) => btn.classList.toggle('sing', bi === hit && hit >= 0))
  const sing = row.querySelector('.word.sing')
  if (sing) {
    const boxRect = lyricsBox.getBoundingClientRect()
    const elRect = sing.getBoundingClientRect()
    const delta = elRect.top - boxRect.top - boxRect.height * 0.35
    if (Math.abs(delta) > 8) lyricsBox.scrollBy({ top: delta, behavior: 'smooth' })
  }
}

function showSung(i) {
  const c = clock()
  if (i < 0) {
    // 未开播：待播放；已开播但还在前奏：前奏中
    if (c.paused || c.currentTime < 0.05) {
      showIdleCaption()
    } else {
      sungCur = -1
      wordCur = -1
      nowEn.textContent = '♪ 前奏中…'
      nowZh.textContent = dubbing ? '伴奏中，准备开口唱' : '马上开始唱歌'
      nowIdx.textContent = `前奏 · 0 / ${SUNG.length}`
      clearReadHighlight()
    }
    return
  }
  i = Math.max(0, Math.min(SUNG.length - 1, i))
  const L = SUNG[i]
  if (i !== sungCur) {
    sungCur = i
    wordCur = -1
    renderCaptionWords(L)
    nowZh.textContent = L.zh
    nowIdx.textContent = `${i + 1} / ${SUNG.length}`
  }
  const wi = findWordIndex(L, c.currentTime)
  if (wi !== wordCur) {
    wordCur = wi
    highlightCaptionWord(wi)
    syncLyricsFocus(i, wi)
  }
}

function syncSung() {
  if (mode !== 'song') return
  const t = clock().currentTime
  const i = findSungIndex(t)
  showSung(i)
}

function tickSync() {
  refreshTime()
  syncSung()
  const c = clock()
  if (!c.paused && !c.ended) rafId = requestAnimationFrame(tickSync)
}

function startSyncLoop() {
  cancelAnimationFrame(rafId)
  rafId = requestAnimationFrame(tickSync)
}

function tokenize(en, keys = []) {
  const keySet = new Set(keys.map((k) => k.toLowerCase()))
  return en.split(/(\s+)/).map((part) => {
    if (/^\s+$/.test(part)) return { type: 'space', text: part }
    const clean = part.replace(/[^A-Za-z']/g, '')
    return {
      type: 'word',
      text: part,
      speak: clean || part,
      key: keySet.has(clean.toLowerCase()),
    }
  })
}

function preferVoice() {
  const voices = speechSynthesis.getVoices()
  return (
    voices.find((v) => /en-US/i.test(v.lang) && /samantha|jenny|aria|google us/i.test(v.name)) ||
    voices.find((v) => /en-GB/i.test(v.lang) && /female|siri|google/i.test(v.name)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  )
}

function speakText(text, opts = {}) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve()
      return
    }
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = opts.rate ?? 0.92
    u.pitch = opts.pitch ?? 1.05
    const v = preferVoice()
    if (v) u.voice = v
    let done = false
    const finish = () => {
      if (done) return
      done = true
      resolve()
    }
    u.onend = finish
    u.onerror = finish
    setTimeout(finish, Math.max(2500, text.length * 120))
    speechSynthesis.speak(u)
  })
}

function renderLyrics() {
  lyricsBox.innerHTML = ''
  LYRICS.forEach((L, i) => {
    const row = document.createElement('div')
    row.className = 'line'
    row.dataset.idx = String(i)
    const en = document.createElement('div')
    en.className = 'en'
    tokenize(L.en, L.keys).forEach((tok) => {
      if (tok.type === 'space') {
        en.appendChild(document.createTextNode(tok.text))
        return
      }
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'word' + (tok.key ? ' key' : '')
      btn.textContent = tok.text
      btn.title = '点击朗读这个单词'
      btn.addEventListener('click', (e) => {
        e.stopPropagation()
        document.querySelectorAll('.word.on').forEach((n) => n.classList.remove('on'))
        btn.classList.add('on')
        modeLabel.textContent = '单词朗读'
        speakText(tok.speak, { rate: 0.88 })
      })
      en.appendChild(btn)
    })
    const zh = document.createElement('div')
    zh.className = 'zh'
    zh.textContent = L.zh
    const acts = document.createElement('div')
    acts.className = 'acts'
    const readLine = document.createElement('button')
    readLine.type = 'button'
    readLine.className = 'btn secondary'
    readLine.textContent = '读整句'
    readLine.addEventListener('click', (e) => {
      e.stopPropagation()
      modeLabel.textContent = '整句朗读'
      speakText(L.en)
    })
    acts.append(readLine)
    row.append(en, zh, acts)
    lyricsBox.appendChild(row)
  })
}

function refreshTime() {
  const c = clock()
  const d = isFinite(c.duration) && c.duration > 0 ? c.duration : 150.0135
  timeLabel.textContent = `${fmt(c.currentTime)} / ${fmt(d)}`
  progressBar.style.width = `${(c.currentTime / d) * 100}%`
}

function setCalib(v) {
  calib = Math.max(-6, Math.min(6, Math.round(v * 4) / 4))
  calVal.textContent = calib === 0 ? '正好对齐' : `${calib < 0 ? '提前' : '延后'} ${Math.abs(calib)} 秒`
  try {
    localStorage.setItem(calibKey(), String(calib))
  } catch {}
  if (mode === 'song') syncSung()
}

function fitLyricsBoxHeight() {
  // 跟读区高度 = 当前位置到视口底，保持原先「占满下方」的高度感
  const top = lyricsBox.getBoundingClientRect().top
  const h = Math.max(280, Math.floor(window.innerHeight - top - 20))
  lyricsBox.style.maxHeight = `${h}px`
}

function highlightReadLine(i) {
  fitLyricsBoxHeight()
  lyricsBox.querySelectorAll('.line').forEach((el, k) => {
    el.classList.toggle('cur', k === i)
  })
  const active = lyricsBox.querySelector('.line.cur')
  if (!active) return
  // 只在跟读区内滚：当前句贴顶，上面已读句向上隐藏，不整页滚动
  const boxRect = lyricsBox.getBoundingClientRect()
  const elRect = active.getBoundingClientRect()
  const delta = elRect.top - boxRect.top - 6
  if (Math.abs(delta) > 2) {
    lyricsBox.scrollBy({ top: delta, behavior: 'smooth' })
  }
}

function clearReadHighlight() {
  lyricsBox.querySelectorAll('.line.cur').forEach((el) => el.classList.remove('cur'))
  lyricsBox.querySelectorAll('.word.sing').forEach((el) => el.classList.remove('sing'))
}

function stopRead() {
  reading = false
  clearTimeout(readTimer)
  speechSynthesis.cancel()
  clearReadHighlight()
  document.getElementById('readAllBtn').classList.remove('active')
  document.getElementById('readAllBtn').textContent = '逐句自动朗读'
  modeLabel.textContent = audio.paused ? '待机' : '跟曲字幕'
  mode = audio.paused ? 'idle' : 'song'
}

async function startReadAll(from = 0) {
  audio.pause()
  stopRead()
  reading = true
  mode = 'read'
  modeLabel.textContent = '逐句朗读'
  document.getElementById('readAllBtn').classList.add('active')
  document.getElementById('readAllBtn').textContent = '停止朗读'
  for (let i = from; i < LYRICS.length && reading; i++) {
    nowEn.textContent = LYRICS[i].en
    nowZh.textContent = LYRICS[i].zh
    nowIdx.textContent = `跟读 ${i + 1} / ${LYRICS.length}`
    highlightReadLine(i)
    await speakText(LYRICS[i].en)
    if (!reading) break
    await new Promise((r) => {
      readTimer = setTimeout(r, 280)
    })
  }
  stopRead()
}

async function startDub() {
  if (!backing || !backing.src) {
    dubStatus.textContent = '缺少伴奏文件，无法消原唱配音。'
    return
  }
  try {
    dubStream = await navigator.mediaDevices.getUserMedia({ audio: true })
  } catch {
    dubStatus.textContent = '未获得麦克风权限，无法配音。'
    return
  }
  if (reading) stopRead()
  // 停掉原唱，只放伴奏
  audio.pause()
  audio.currentTime = 0
  audio.volume = 1

  dubChunks = []
  dubBlob = null
  dubbing = true
  if (dubAudio) {
    dubAudio.style.display = 'none'
    dubAudio.removeAttribute('src')
  }
  mediaRecorder = new MediaRecorder(dubStream)
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size) dubChunks.push(e.data)
  }
  mediaRecorder.onstop = () => {
    dubBlob = new Blob(dubChunks, { type: 'audio/webm' })
    if (dubAudio) {
      dubAudio.src = URL.createObjectURL(dubBlob)
      dubAudio.style.display = 'block'
    }
    dubStatus.textContent = `配音完成（${Math.round(dubBlob.size / 1024)} KB）。可试听；下载为插画+字幕 MP4（你的歌声）。`
    document.getElementById('downloadDubBtn').disabled = false
    const makeBtn = document.getElementById('makeShareBtn')
    if (makeBtn) makeBtn.disabled = false
    dubStream?.getTracks().forEach((t) => t.stop())
  }
  mediaRecorder.start()

  dubRate = Number(speedSelect.value) || 1
  backing.playbackRate = dubRate
  backing.currentTime = 0
  backing.volume = 1
  mode = 'song'
  modeLabel.textContent = '配音跟唱中'
  showSung(-1)
  try {
    await backing.play()
  } catch (e) {
    dubStatus.textContent = '伴奏无法播放，请检查伴奏文件。'
    stopDub()
    return
  }
  mode = 'song'
  modeLabel.textContent = '配音跟唱中'
  startSyncLoop()
  syncSung()
  dubStatus.textContent = '正在录你的声音（原唱已消，只放伴奏）…上方唱到哪个词就亮哪个词，再点「结束配音」。'
  document.getElementById('dubBtn').textContent = '结束配音'
  document.getElementById('dubBtn').classList.add('danger')
  const meta = document.querySelector('.audio-meta span')
  if (meta) meta.textContent = '配音伴奏'
}

function stopDub() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop()
  dubbing = false
  backing?.pause()
  if (backing) backing.currentTime = 0
  audio.pause()
  audio.volume = 1
  cancelAnimationFrame(rafId)
  document.getElementById('dubBtn').textContent = '开始配音'
  document.getElementById('dubBtn').classList.remove('danger')
  mode = 'idle'
  const meta = document.querySelector('.audio-meta span')
  if (meta) meta.textContent = '听歌曲'
  showIdleCaption()
}

function toggleDub() {
  if (mediaRecorder && mediaRecorder.state === 'recording') stopDub()
  else startDub()
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('插画加载失败'))
    img.src = src
  })
}

async function decodeAudioBlob(blobOrUrl) {
  const actx = new AudioContext()
  try {
    const ab =
      typeof blobOrUrl === 'string'
        ? await fetch(blobOrUrl).then((r) => {
            if (!r.ok) throw new Error('伴奏加载失败')
            return r.arrayBuffer()
          })
        : await blobOrUrl.arrayBuffer()
    return await actx.decodeAudioData(ab.slice(0))
  } finally {
    await actx.close().catch(() => {})
  }
}

async function mixVoiceAndBacking(voiceBuf, instBuf) {
  const sr = 44100
  const duration = Math.max(0.2, voiceBuf.duration)
  const frames = Math.ceil(duration * sr)
  const offline = new OfflineAudioContext(2, frames, sr)
  const voice = offline.createBufferSource()
  voice.buffer = voiceBuf
  const vg = offline.createGain()
  vg.gain.value = 1.2
  voice.connect(vg)
  vg.connect(offline.destination)

  const inst = offline.createBufferSource()
  inst.buffer = instBuf
  inst.playbackRate.value = dubRate || 1
  const ig = offline.createGain()
  ig.gain.value = 0.82
  inst.connect(ig)
  ig.connect(offline.destination)

  voice.start(0)
  inst.start(0)
  return offline.startRendering()
}

function drawCoverImage(ctx, img, W, H) {
  const ir = img.width / img.height
  const cr = W / H
  let dw
  let dh
  let dx
  let dy
  if (ir > cr) {
    dh = H
    dw = H * ir
    dx = (W - dw) / 2
    dy = 0
  } else {
    dw = W
    dh = W / ir
    dx = 0
    dy = (H - dh) / 2
  }
  ctx.drawImage(img, dx, dy, dw, dh)
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  if (!words.length) return ['']
  const lines = []
  let line = words[0]
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`
    if (ctx.measureText(test).width <= maxWidth) line = test
    else {
      lines.push(line)
      line = words[i]
    }
  }
  lines.push(line)
  return lines
}

function drawDubVideoFrame(ctx, img, t) {
  const W = ctx.canvas.width
  const H = ctx.canvas.height
  ctx.fillStyle = '#1a1408'
  ctx.fillRect(0, 0, W, H)
  drawCoverImage(ctx, img, W, H)

  const dockH = Math.round(H * 0.32)
  const grd = ctx.createLinearGradient(0, H - dockH, 0, H)
  grd.addColorStop(0, 'rgba(0,0,0,0)')
  grd.addColorStop(0.28, 'rgba(0,0,0,0.42)')
  grd.addColorStop(1, 'rgba(0,0,0,0.78)')
  ctx.fillStyle = grd
  ctx.fillRect(0, H - dockH, W, dockH)

  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.font = `700 ${Math.round(W * 0.018)}px "PingFang SC", sans-serif`
  ctx.fillText((SONG_META.titleEn || 'Song') + ' · 我的配音', Math.round(W * 0.04), H - dockH + Math.round(H * 0.055))

  const padX = Math.round(W * 0.04)
  const maxW = W - padX * 2
  const i = findSungIndex(t)
  let en = '♪ 前奏中…'
  let zh = '准备开口唱'
  let words = null
  let wi = -1
  if (i >= 0) {
    const L = SUNG[i]
    en = L.en
    zh = L.zh
    words = L.words || null
    wi = findWordIndex(L, t)
  }

  const enSize = Math.round(W * 0.036)
  const zhSize = Math.round(W * 0.022)
  const enY = H - Math.round(H * 0.145)
  ctx.font = `800 ${enSize}px "PingFang SC", sans-serif`
  ctx.textBaseline = 'alphabetic'

  if (words?.length) {
    // 词级高亮：按行排布
    const gap = Math.round(enSize * 0.28)
    let x = padX
    let y = enY
    const lineH = Math.round(enSize * 1.35)
    words.forEach((w, idx) => {
      const label = w.text
      ctx.font = `800 ${enSize}px "PingFang SC", sans-serif`
      const tw = ctx.measureText(label).width
      if (x + tw > padX + maxW && x > padX) {
        x = padX
        y += lineH
      }
      if (idx === wi) {
        const bh = Math.round(enSize * 1.15)
        const pad = Math.round(enSize * 0.12)
        ctx.fillStyle = '#fcc80d'
        ctx.beginPath()
        const rr = 8
        const bx = x - pad
        const by = y - enSize + Math.round(enSize * 0.18)
        const bw = tw + pad * 2
        ctx.moveTo(bx + rr, by)
        ctx.arcTo(bx + bw, by, bx + bw, by + bh, rr)
        ctx.arcTo(bx + bw, by + bh, bx, by + bh, rr)
        ctx.arcTo(bx, by + bh, bx, by, rr)
        ctx.arcTo(bx, by, bx + bw, by, rr)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#1a1408'
      } else if (wi >= 0 && idx < wi) {
        ctx.fillStyle = 'rgba(255,255,255,0.95)'
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.72)'
      }
      ctx.fillText(label, x, y)
      x += tw + gap
    })
  } else {
    ctx.fillStyle = '#fff'
    const lines = wrapCanvasText(ctx, en, maxW).slice(0, 2)
    lines.forEach((line, li) => {
      ctx.fillText(line, padX, enY + li * Math.round(enSize * 1.25))
    })
  }

  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.font = `600 ${zhSize}px "PingFang SC", sans-serif`
  ctx.fillText(zh, padX, H - Math.round(H * 0.055))
}

async function renderDubMp4ByWebCodecs(img, mixed) {
  if (!window.VideoEncoder || !window.AudioEncoder || !window.Mp4Muxer) {
    throw new Error('当前浏览器不支持 WebCodecs 导出 MP4')
  }
  const W = 1280
  const H = 720
  const fps = 30
  const duration = mixed.duration
  const totalFrames = Math.max(1, Math.ceil(duration * fps))
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { alpha: false })

  const muxer = new Mp4Muxer.Muxer({
    target: new Mp4Muxer.ArrayBufferTarget(),
    video: { codec: 'avc', width: W, height: H },
    audio: {
      codec: 'aac',
      numberOfChannels: mixed.numberOfChannels,
      sampleRate: mixed.sampleRate,
    },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  })

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => console.error(e),
  })
  videoEncoder.configure({
    codec: 'avc1.42001f',
    width: W,
    height: H,
    bitrate: 3_500_000,
    framerate: fps,
  })

  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (e) => console.error(e),
  })
  audioEncoder.configure({
    codec: 'mp4a.40.2',
    sampleRate: mixed.sampleRate,
    numberOfChannels: mixed.numberOfChannels,
    bitrate: 160_000,
  })

  // 音频
  const ch = mixed.numberOfChannels
  const sr = mixed.sampleRate
  const planars = Array.from({ length: ch }, (_, c) => mixed.getChannelData(c))
  const chunkFrames = 1024
  for (let offset = 0; offset < mixed.length; offset += chunkFrames) {
    const n = Math.min(chunkFrames, mixed.length - offset)
    const data = new Float32Array(n * ch)
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < ch; c++) data[i * ch + c] = planars[c][offset + i]
    }
    const audioData = new AudioData({
      format: 'f32',
      sampleRate: sr,
      numberOfFrames: n,
      numberOfChannels: ch,
      timestamp: Math.round((offset / sr) * 1e6),
      data,
    })
    audioEncoder.encode(audioData)
    audioData.close()
  }
  await audioEncoder.flush()
  audioEncoder.close()

  // 视频帧
  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps
    drawDubVideoFrame(ctx, img, t)
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round((f / fps) * 1e6),
      duration: Math.round(1e6 / fps),
    })
    videoEncoder.encode(frame, { keyFrame: f % fps === 0 })
    frame.close()
    if (f % 12 === 0 || f === totalFrames - 1) {
      dubStatus.textContent = `正在合成配音视频… ${Math.min(99, Math.round(((f + 1) / totalFrames) * 100))}%`
      await new Promise((r) => setTimeout(r, 0))
    }
  }
  await videoEncoder.flush()
  videoEncoder.close()
  muxer.finalize()
  return new Blob([muxer.target.buffer], { type: 'video/mp4' })
}

async function renderDubMp4ByRecorder(img, mixed) {
  const W = 1280
  const H = 720
  const fps = 30
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { alpha: false })

  const actx = new AudioContext()
  const dest = actx.createMediaStreamDestination()
  const src = actx.createBufferSource()
  src.buffer = mixed
  src.connect(dest)

  const canvasStream = canvas.captureStream(fps)
  const stream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ])
  const mime =
    [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ].find((t) => MediaRecorder.isTypeSupported(t)) || ''

  const chunks = []
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 3_500_000 } : undefined)
  rec.ondataavailable = (e) => {
    if (e.data?.size) chunks.push(e.data)
  }

  const done = new Promise((resolve, reject) => {
    rec.onstop = () => resolve()
    rec.onerror = () => reject(new Error('录制导出失败'))
  })

  await actx.resume()
  rec.start(200)
  src.start(0)

  const duration = mixed.duration
  const t0 = performance.now()
  await new Promise((resolve) => {
    const tick = () => {
      const t = Math.min(duration, (performance.now() - t0) / 1000)
      drawDubVideoFrame(ctx, img, t)
      dubStatus.textContent = `正在合成配音视频… ${Math.min(99, Math.round((t / duration) * 100))}%`
      if (t >= duration - 0.02) resolve()
      else requestAnimationFrame(tick)
    }
    tick()
  })

  await new Promise((r) => setTimeout(r, 120))
  if (rec.state !== 'inactive') rec.stop()
  src.stop()
  await done
  await actx.close().catch(() => {})
  stream.getTracks().forEach((t) => t.stop())

  const type = mime.startsWith('video/mp4') ? 'video/mp4' : chunks[0]?.type || 'video/webm'
  return new Blob(chunks, { type })
}

async function downloadDub() {
  if (!dubBlob || dubExporting) return
  const btn = document.getElementById('downloadDubBtn')
  dubExporting = true
  btn.disabled = true
  dubStatus.textContent = '正在合成配音视频（插画 + 字幕 + 伴奏 + 你的歌声）…'
  try {
    const img = await loadImage(SONG_META.cover || 'assets/cover.png')
    const voiceBuf = await decodeAudioBlob(dubBlob)
    const backingUrl = backing?.currentSrc || backing?.src || 'assets/FamilyMakesaHappyLittle-instrumental.m4a'
    const instBuf = await decodeAudioBlob(backingUrl)
    const mixed = await mixVoiceAndBacking(voiceBuf, instBuf)

    let blob
    let filename = 'FamilyMakesMeHappy-我的配音.mp4'
    try {
      blob = await renderDubMp4ByWebCodecs(img, mixed)
    } catch (err) {
      console.warn('WebCodecs MP4 失败，改用录制导出', err)
      blob = await renderDubMp4ByRecorder(img, mixed)
      if (!(blob.type || '').includes('mp4')) {
        filename = 'FamilyMakesMeHappy-我的配音.webm'
      }
    }

    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30_000)
    dubStatus.textContent =
      filename.endsWith('.mp4')
        ? `配音视频已下载（${Math.round(blob.size / 1024)} KB，插画+字幕+你的歌声）。`
        : `已下载视频，但当前浏览器只能导出 WebM。换 Safari/新版 Chrome 可得到 MP4。`
  } catch (e) {
    console.error(e)
    dubStatus.textContent = `合成失败：${e?.message || e}`
  } finally {
    dubExporting = false
    btn.disabled = false
  }
}

function buildQr(text) {
  const box = document.getElementById('qrcode')
  box.innerHTML = ''
  if (typeof qrcode !== 'function') {
    box.textContent = '二维码库未加载'
    return
  }
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  box.innerHTML = qr.createImgTag(4, 8)
}

async function makeShareCard() {
  const url = (shareUrlInput.value || location.href).trim()
  buildQr(url)
  const canvas = document.getElementById('shareCard')
  const ctx = canvas.getContext('2d')
  const W = 720
  const H = 1080
  canvas.width = W
  canvas.height = H

  const grd = ctx.createLinearGradient(0, 0, 0, H)
  grd.addColorStop(0, '#fff8e8')
  grd.addColorStop(1, '#e7f5ff')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = '#1b96d5'
  ctx.font = 'bold 42px PingFang SC, sans-serif'
  ctx.fillText(SONG_META.titleEn || 'Song Learn', 48, 90)
  ctx.fillStyle = '#df3a26'
  ctx.font = 'bold 30px PingFang SC, sans-serif'
  ctx.fillText((SONG_META.titleZh || '歌曲') + ' · 我的配音', 48, 140)

  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image()
      im.onload = () => resolve(im)
      im.onerror = reject
      im.src = SONG_META.cover || 'assets/cover.png'
    })
    const iw = W - 96
    const ih = (img.height / img.width) * iw
    ctx.drawImage(img, 48, 180, iw, Math.min(ih, 420))
  } catch {
    ctx.fillStyle = '#f6e9d6'
    ctx.fillRect(48, 180, W - 96, 320)
  }

  ctx.fillStyle = '#2b3138'
  ctx.font = '22px PingFang SC, sans-serif'
  ctx.fillText(dubBlob ? '已完成配音，扫码打开学习页一起听' : '扫码打开学习页 · 听读唱练', 48, 640)
  ctx.fillStyle = '#7a848d'
  ctx.font = '18px PingFang SC, sans-serif'
  const lines = wrapText(ctx, url, W - 96)
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, 48, 680 + i * 28))

  const qrImg = document.querySelector('#qrcode img')
  if (qrImg) {
    await new Promise((r) => {
      if (qrImg.complete) r()
      else qrImg.onload = r
    })
    ctx.fillStyle = '#fff'
    ctx.fillRect(W - 48 - 220, H - 48 - 240, 220, 220)
    ctx.drawImage(qrImg, W - 48 - 204, H - 48 - 224, 188, 188)
  }

  ctx.fillStyle = '#8a6a00'
  ctx.font = '16px PingFang SC, sans-serif'
  ctx.fillText('微信朋友圈：长按保存本分享卡后发布', 48, H - 48)

  document.getElementById('downloadCardBtn').disabled = false
  dubStatus.textContent = '分享卡已生成。可下载分享卡发朋友圈；二维码指向上方链接。'
}

function wrapText(ctx, text, maxWidth) {
  const out = []
  let line = ''
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth) {
      out.push(line)
      line = ch
    } else line = test
  }
  if (line) out.push(line)
  return out
}

function downloadCard() {
  const canvas = document.getElementById('shareCard')
  const a = document.createElement('a')
  a.href = canvas.toDataURL('image/png')
  a.download = (SONG_META.id || 'song') + '-分享卡.png'
  a.click()
}

function copyShareText() {
  const url = (shareUrlInput.value || location.href).trim()
  const text = `我在学《${SONG_META.titleEn || ''}｜${SONG_META.titleZh || ''}》，还录了配音！一起听读唱：${url}`
  navigator.clipboard?.writeText(text)
  dubStatus.textContent = '分享文案已复制。'
}

playBtn.addEventListener('click', () => {
  const c = clock()
  if (c.paused) c.play().catch(() => {})
  else c.pause()
})

function onMediaPlay() {
  playBtn.textContent = '❚❚'
  if (reading) stopRead()
  mode = 'song'
  modeLabel.textContent = dubbing || isDubRecording() ? '配音跟唱中' : '跟曲字幕 · LRC'
  startSyncLoop()
}

function onMediaPause(el) {
  // 配音时原曲保持暂停，不要误触发 UI
  if (el === audio && dubbing) return
  if (el === backing && !dubbing) return
  playBtn.textContent = '▶'
  cancelAnimationFrame(rafId)
  if (!SUNG.length || clock().currentTime < SUNG[0].time + calib) showIdleCaption()
}

function onMediaEnded(el) {
  if (el === audio && dubbing) return
  if (el === backing && !dubbing) return
  if (dubbing || isDubRecording()) {
    stopDub()
    dubStatus.textContent = (dubStatus.textContent || '') + ' 伴奏已结束。'
    return
  }
  mode = 'idle'
  cancelAnimationFrame(rafId)
  showIdleCaption()
  refreshTime()
}

audio.addEventListener('play', onMediaPlay)
backing?.addEventListener('play', onMediaPlay)
audio.addEventListener('pause', () => onMediaPause(audio))
backing?.addEventListener('pause', () => onMediaPause(backing))
audio.addEventListener('seeked', () => {
  if (dubbing) return
  refreshTime()
  if (mode === 'song') syncSung()
  else if (audio.paused && (!SUNG.length || audio.currentTime < SUNG[0].time + calib)) showIdleCaption()
})
backing?.addEventListener('seeked', () => {
  if (!dubbing) return
  refreshTime()
  if (mode === 'song') syncSung()
})
audio.addEventListener('timeupdate', () => {
  if (!dubbing) refreshTime()
})
backing?.addEventListener('timeupdate', () => {
  if (dubbing) refreshTime()
})
audio.addEventListener('loadedmetadata', refreshTime)
backing?.addEventListener('loadedmetadata', refreshTime)
audio.addEventListener('ended', () => onMediaEnded(audio))
backing?.addEventListener('ended', () => onMediaEnded(backing))

speedSelect.addEventListener('change', () => {
  const rate = Number(speedSelect.value)
  audio.playbackRate = rate
  if (backing) backing.playbackRate = rate
  modeLabel.textContent = dubbing ? `配音跟唱中 · ${rate}x` : `跟曲字幕 · ${rate}x`
  if (mode === 'song') syncSung()
})

document.getElementById('calEarlier').addEventListener('click', () => setCalib(calib - 0.25))
document.getElementById('calLater').addEventListener('click', () => setCalib(calib + 0.25))
document.getElementById('clearPinsBtn')?.addEventListener('click', () => {
  setCalib(0)
  modeLabel.textContent = '已重置校准'
})
document.getElementById('readAllBtn').addEventListener('click', () => {
  if (reading) stopRead()
  else startReadAll(0)
})
document.getElementById('dubBtn').addEventListener('click', toggleDub)
document.getElementById('downloadDubBtn').addEventListener('click', downloadDub)
document.getElementById('makeShareBtn').addEventListener('click', makeShareCard)
document.getElementById('downloadCardBtn').addEventListener('click', downloadCard)
document.getElementById('copyShareBtn').addEventListener('click', copyShareText)

function applyMeta() {
  const m = SONG_META || {}
  document.title = m.titlePage || m.titleEn || 'Song Learn'
  const badge = document.getElementById('songBadge')
  const h1 = document.getElementById('songTitle')
  const sub = document.getElementById('songSub')
  const cover = document.getElementById('coverImg')
  if (badge) badge.textContent = m.badge || 'SONG'
  if (h1) {
    const en = m.titleEn || 'Song'
    const parts = en.split(/\s+/)
    if (parts.length >= 3) {
      h1.innerHTML = parts.slice(0, -2).join(' ') + ' <span>' + parts.slice(-2).join(' ') + '</span>'
    } else {
      h1.innerHTML = '<span>' + en + '</span>'
    }
  }
  if (sub) sub.textContent = m.titleZh || ''
  if (cover) {
    cover.src = m.cover || 'assets/cover.png'
    cover.alt = m.titleZh || m.titleEn || 'cover'
  }
  if (audio) audio.src = m.song || 'assets/song.m4a'
  if (backing) backing.src = m.backing || m.song || 'assets/song.m4a'
}

async function boot() {
  const res = await fetch('content.json', { cache: 'no-store' })
  if (!res.ok) throw new Error('缺少 content.json，请先在后台生成歌曲页')
  const data = await res.json()
  SONG_META = data.meta || {}
  LYRICS = data.lyrics || []
  SUNG = data.sung || []
  applyMeta()
  try {
    const saved = parseFloat(localStorage.getItem(calibKey()))
    if (isFinite(saved)) calib = saved
  } catch {}
  shareUrlInput.value = location.href.split('#')[0]
  setCalib(calib)
  renderLyrics()
  fitLyricsBoxHeight()
  window.addEventListener('resize', fitLyricsBoxHeight)
  showIdleCaption()
  refreshTime()
  if ('speechSynthesis' in window) speechSynthesis.getVoices()
}

boot().catch((e) => {
  console.error(e)
  const el = document.getElementById('nowEn')
  if (el) el.textContent = '加载失败'
  const zh = document.getElementById('nowZh')
  if (zh) zh.textContent = String(e.message || e)
})
