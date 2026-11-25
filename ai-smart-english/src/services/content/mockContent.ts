import { BOOKS, getBook } from '@/mock/books'
import type { BookContent, LevelId } from '@/types/learning'

export interface ContentProvider {
  getBook(contentId: string): Promise<BookContent | null>
  listLicensedBooks(levelId?: LevelId): Promise<BookContent[]>
}

export const mockContentProvider: ContentProvider = {
  async getBook(contentId: string) {
    return getBook(contentId)
  },
  async listLicensedBooks(levelId?: LevelId) {
    if (!levelId) return [...BOOKS]
    return BOOKS.filter((b) => b.levelId === levelId)
  },
}
