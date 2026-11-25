import type { BookContent, BookPage } from '@/types/learning'
import {
  storybooksById,
  storybooksContentId,
  storybooksCoverUrl,
  storybooksPageAudioUrl,
  storybooksPageUrl,
  type StorybooksMeta,
} from './catalog'

export interface LoadedStorybook {
  meta: StorybooksMeta
  book: BookContent
}

function stripTags(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&rdquo;/gi, '"')
    .replace(/&ldquo;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/** 解析 Storybooks Canada 故事页：插画 + 英文 + 按页真人 MP3 */
export function parseStorybooksHtml(html: string, id: string): BookPage[] {
  const blocks = [...html.matchAll(/id="text(\d+)"([\s\S]*?)(?=id="text\d+"|<hr>\s*<div id="footer"|$)/gi)]
  const pages: BookPage[] = []

  for (const m of blocks) {
    const num = Number(m[1])
    const chunk = m[2] || ''
    const img = chunk.match(/src="(\/images\/[^"]+\.jpg)"/i)
    const alt = chunk.match(/alt="([^"]*)"/i)?.[1] || ''
    // 封面用 h1>span.def；内页用 levelN-txt def > h3
    const textMatch =
      chunk.match(/level\d+-txt def"><h3>\s*([\s\S]*?)\s*<\/h3>/i) ||
      chunk.match(/<h1[^>]*>\s*<span class="def">\s*([\s\S]*?)\s*<\/span>/i) ||
      chunk.match(/class="def">\s*([\s\S]*?)\s*<\/span>/i)
    const text = stripTags(textMatch?.[1] || '')
    if (!img && !text) continue

    const nn = String(num).padStart(2, '0')
    const imageUrl = img ? `/storybooks${img[1]}` : `/storybooks/images/${id}/${nn}.jpg`
    const audioUrl = storybooksPageAudioUrl(id, num)
    const hotspotWords = text
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z']/g, ''))
      .filter((w) => w.length >= 3)
      .filter((w, i, arr) => arr.indexOf(w) === i)
      .slice(0, 8)

    pages.push({
      page: num,
      text: text || alt || '…',
      imageHint: alt,
      imageUrl,
      audioUrl,
      hotspotWords,
    })
  }

  // 兜底：按图片序号拼页（HTML 结构变动时）
  if (!pages.length) {
    const imgs = [...html.matchAll(/src="(\/images\/\d+\/(\d+)\.jpg)"/gi)]
    for (const im of imgs) {
      const num = Number(im[2])
      pages.push({
        page: num,
        text: '…',
        imageUrl: `/storybooks${im[1]}`,
        audioUrl: storybooksPageAudioUrl(id, num),
      })
    }
    pages.sort((a, b) => a.page - b.page)
  }

  return pages
    .filter((p) => p.page > 0)
    .sort((a, b) => a.page - b.page)
    .map((p, i) => ({ ...p, page: i + 1 }))
}

function buildQuiz(meta: StorybooksMeta, pages: BookPage[]): BookContent['quiz'] {
  const sample = pages.map((p) => p.text).find((t) => /[a-zA-Z]{3,}/.test(t)) || meta.title
  const word =
    sample
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z']/g, ''))
      .find((w) => w.length >= 4) || meta.title.split(/\s+/)[0]
  return {
    questionId: `sb_quiz_${meta.id}`,
    prompt: '故事里出现过哪个词？（听读后选）',
    options: [word, 'spaceship', 'broccoli'],
    correctIndex: 0,
  }
}

export async function loadStorybook(id: string): Promise<LoadedStorybook> {
  const meta = storybooksById(id)
  if (!meta) throw new Error(`未收录的有声绘本：${id}`)

  const res = await fetch(storybooksPageUrl(id))
  if (!res.ok) throw new Error(`有声绘本加载失败（${res.status}）`)
  const html = await res.text()
  const pages = parseStorybooksHtml(html, id)
  if (!pages.length) throw new Error('有声绘本页解析为空')

  // 从页面尽量抽取 Read by
  const readerMatch = html.match(/Read by[\s\S]{0,120}?<p[^>]*>\s*([^<]+)/i)
  const reader = stripTags(readerMatch?.[1] || meta.reader)

  const book: BookContent = {
    contentId: storybooksContentId(id),
    title: meta.title,
    subtitle: meta.description,
    author: meta.author,
    illustrator: meta.illustrator,
    source: `Storybooks Canada · Read by ${reader}`,
    license: `${meta.license} · storybookscanada.ca / African Storybook`,
    levelId: meta.levelId,
    theme: meta.theme,
    coverEmoji: '🎧',
    format: 'pages',
    pages,
    quiz: buildQuiz(meta, pages),
  }

  return { meta: { ...meta, reader }, book }
}

export function shelfItemFromStory(meta: StorybooksMeta) {
  return {
    contentId: storybooksContentId(meta.id),
    id: meta.id,
    title: meta.title,
    theme: meta.theme,
    coverUrl: storybooksCoverUrl(meta.id),
    ageHint: meta.ageHint,
    creator: meta.reader,
    hasHumanAudio: true as const,
    license: meta.license,
  }
}
