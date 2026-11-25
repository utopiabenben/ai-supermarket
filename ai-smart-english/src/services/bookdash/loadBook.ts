import type { BookContent, BookPage } from '@/types/learning'
import {
  BOOKDASH_ORIGIN,
  bookdashBySlug,
  bookdashContentId,
  bookdashCoverUrl,
  bookdashPageUrl,
  type BookDashMeta,
} from './catalog'

export interface LoadedBookDash {
  meta: BookDashMeta
  book: BookContent
}

function stripTags(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&rdquo;/gi, '"')
    .replace(/&ldquo;/gi, '"')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/\s+/g, ' ')
    .trim()
}

/** 从 Book Dash HTML 章节页解析「插画 + 英文句」翻页结构 */
export function parseBookDashHtml(html: string, slug: string): BookPage[] {
  const wrapper = html.match(/<div id="wrapper">([\s\S]*?)(?:<div id="footer"|<\/body>)/i)?.[1] || html
  const tokens = [...wrapper.matchAll(/<p>\s*<img[^>]+>|<p>([\s\S]*?)<\/p>|<img[^>]+>/gi)]

  type Draft = { imageUrl?: string; imageHint?: string; texts: string[] }
  const drafts: Draft[] = []
  let current: Draft | null = null

  const pushCurrent = () => {
    if (!current) return
    if (current.imageUrl || current.texts.some(Boolean)) drafts.push(current)
    current = null
  }

  const takeImg = (chunk: string) => {
    const src = chunk.match(/src=["']([^"']+)["']/i)?.[1]
    const alt = chunk.match(/alt=["']([^"']*)["']/i)?.[1] || ''
    if (!src) return
    pushCurrent()
    const file = src.split('/').pop() || src
    current = {
      imageUrl: `${BOOKDASH_ORIGIN}/${slug}/en/images/${file}`,
      imageHint: alt,
      texts: [],
    }
  }

  for (const m of tokens) {
    const chunk = m[0]
    if (/<img/i.test(chunk)) {
      takeImg(chunk)
      continue
    }
    const text = stripTags(m[1] || '')
    if (!text) continue
    // 跳过署名/许可尾注，不当作故事页
    if (/^created by\b/i.test(text) || /^this work is licensed\b/i.test(text) || /^creative commons\b/i.test(text)) {
      continue
    }
    if (!current) current = { texts: [] }
    current.texts.push(text)
  }
  pushCurrent()

  const pages: BookPage[] = drafts
    .map((d, i) => {
      const text = d.texts.join(' ').trim()
      const hotspotWords = text
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z']/g, ''))
        .filter((w) => w.length >= 3)
        .filter((w, idx, arr) => arr.indexOf(w) === idx)
        .slice(0, 8)
      return {
        page: i + 1,
        text: text || d.imageHint || '…',
        imageHint: d.imageHint,
        imageUrl: d.imageUrl,
        hotspotWords,
      }
    })
    .filter((p) => p.imageUrl || (p.text && p.text !== '…'))

  return pages
}

function buildQuiz(meta: BookDashMeta, pages: BookPage[]): BookContent['quiz'] {
  const sample = pages.map((p) => p.text).find((t) => /[a-zA-Z]{3,}/.test(t)) || meta.title
  const word =
    sample
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z']/g, ''))
      .find((w) => w.length >= 4) || meta.title.split(/\s+/)[0]
  return {
    questionId: `bd_quiz_${meta.slug}`,
    prompt: `故事里出现过哪个词？（听读后选）`,
    options: [word, 'spaceship', 'broccoli'],
    correctIndex: 0,
  }
}

export async function loadBookDashBook(slug: string): Promise<LoadedBookDash> {
  const meta = bookdashBySlug(slug)
  if (!meta) throw new Error(`未收录的 Book Dash 绘本：${slug}`)

  const url = bookdashPageUrl(slug)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`绘本加载失败（${res.status}）`)
  const html = await res.text()
  const pages = parseBookDashHtml(html, slug)
  if (!pages.length) throw new Error('绘本页解析为空')

  const book: BookContent = {
    contentId: bookdashContentId(slug),
    title: meta.title,
    subtitle: meta.description,
    author: meta.creator,
    illustrator: 'Book Dash volunteers',
    source: 'Book Dash',
    license: 'CC BY 4.0 · bookdash.org',
    levelId: meta.levelId,
    theme: meta.theme,
    coverEmoji: '📖',
    format: 'pages',
    pages,
    quiz: buildQuiz(meta, pages),
  }

  return { meta, book }
}

export function shelfItemFromMeta(meta: BookDashMeta) {
  return {
    contentId: bookdashContentId(meta.slug),
    slug: meta.slug,
    title: meta.title,
    theme: meta.theme,
    coverUrl: bookdashCoverUrl(meta.slug),
    ageHint: meta.ageHint,
    creator: meta.creator,
  }
}
