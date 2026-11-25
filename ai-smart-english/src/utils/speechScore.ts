/** 本地口语打分：目标句 vs 识别文本 */

export type SpeechScoreDetail = {
  score: number
  accuracy: number
  fluency: number
  completeness: number
  matched: string[]
  missed: string[]
  transcript: string
  feedback: string
}

function normWords(text: string): string[] {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

function lev(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[m][n]
}

function wordClose(a: string, b: string): boolean {
  if (a === b) return true
  if (a.length >= 3 && b.length >= 3 && (a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)))) return true
  const d = lev(a, b)
  return d <= 1 || d / Math.max(a.length, b.length) <= 0.34
}

export function scoreSpeech(
  target: string,
  transcript: string,
  opts?: { durationSec?: number; hasAudio?: boolean },
): SpeechScoreDetail {
  const want = normWords(target)
  const got = normWords(transcript)
  const matched: string[] = []
  const missed: string[] = []
  const used = new Set<number>()

  for (const w of want) {
    let hit = -1
    for (let i = 0; i < got.length; i++) {
      if (used.has(i)) continue
      if (wordClose(w, got[i])) {
        hit = i
        break
      }
    }
    if (hit >= 0) {
      used.add(hit)
      matched.push(w)
    } else {
      missed.push(w)
    }
  }

  const accuracy = want.length ? matched.length / want.length : 0
  const completeness = accuracy
  // 流畅：时长大致落在「每词 0.35–0.9 秒」更自然
  const dur = opts?.durationSec ?? 0
  let fluency = 0.75
  if (dur > 0 && want.length) {
    const per = dur / want.length
    if (per >= 0.28 && per <= 1.1) fluency = 0.95
    else if (per < 0.2 || per > 1.8) fluency = 0.55
    else fluency = 0.78
  } else if (!transcript && opts?.hasAudio) {
    fluency = 0.7
  }

  let score = Math.round((accuracy * 0.62 + completeness * 0.2 + fluency * 0.18) * 100)
  if (!transcript && opts?.hasAudio) {
    // 有声音但未识别出文字：给参与鼓励分，不假装满分
    score = 68
  }
  if (!transcript && !opts?.hasAudio) {
    score = 60
  }
  score = Math.max(0, Math.min(100, score))

  let feedback = ''
  if (!opts?.hasAudio && !transcript) {
    feedback = '这次是听读参与，很棒！下次可以试试对着麦克风说出来。'
  } else if (!transcript && opts?.hasAudio) {
    feedback = '听到你的声音啦！再说清楚一点点会更好，我们再试一次吧。'
  } else if (score >= 90) {
    feedback = `太棒了！「${target}」说得很清楚。`
  } else if (score >= 75) {
    feedback = missed.length
      ? `不错！还可以再练：${missed.slice(0, 3).join(', ')}`
      : `说得很好，继续保持！`
  } else if (score >= 55) {
    feedback = missed.length
      ? `加油！试试把这些词说完整：${missed.slice(0, 3).join(', ')}`
      : '再大声、慢一点说，你会更好。'
  } else {
    feedback = `别着急，先听示范，再跟读「${target}」。`
  }

  return {
    score,
    accuracy: Math.round(accuracy * 100),
    fluency: Math.round(fluency * 100),
    completeness: Math.round(completeness * 100),
    matched,
    missed,
    transcript: transcript.trim(),
    feedback,
  }
}
