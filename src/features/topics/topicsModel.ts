import type { TopicLesson, TopicRow, TopicWord } from '@/services/topics'

// Pure helpers of the Topics admin (design Quiz Admin v3 → Topics).

export const TOPIC_COLORS = ['#FFE9D6', '#FFF3C4', '#DDEBFF', '#DDF3E6', '#FFE0EA', '#DFF4F4', '#E6E3FF', '#E3F5D8']

export const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

/** "F" for "Food & Drinks": shown when there is no icon. */
export const monogram = (title: string) => (title.trim().charAt(0) || '?').toUpperCase()

export function topicStats(rows: TopicRow[]) {
  const words = rows.reduce((a, t) => a + t.words, 0)
  const images = rows.reduce((a, t) => a + t.images, 0)
  // English is always there: 1 + locales_done of 25 languages per word.
  const trDone = rows.reduce((a, t) => a + t.words * (1 + t.locales_done), 0)
  return {
    topics: rows.length,
    published: rows.filter((t) => t.status === 'published').length,
    lessons: rows.reduce((a, t) => a + t.lessons, 0),
    freeLessons: rows.reduce((a, t) => a + t.free_lessons, 0),
    words,
    images,
    missingImages: words - images,
    translatedPct: pct(trDone, words * 25),
    topicsToTranslate: rows.filter((t) => t.words > 0 && t.locales_done < 24).length,
  }
}

export function accessSummary(t: Pick<TopicRow, 'lessons' | 'free_lessons'>) {
  if (t.lessons === 0) return { main: 'No lessons', sub: '', tone: 'muted' as const }
  if (t.free_lessons === t.lessons) return { main: 'All free', sub: `${t.lessons} lessons`, tone: 'green' as const }
  if (t.free_lessons === 0) return { main: 'All Premium', sub: `${t.lessons} lessons`, tone: 'brand' as const }
  return { main: `${t.free_lessons} free`, sub: `${t.lessons - t.free_lessons} Premium`, tone: 'ink' as const }
}

/** The single *starred* part of an example must be the word (app's fill-in-the-blank). */
export function exampleError(example: string, word: string): string | null {
  const t = example.trim()
  if (!t) return 'Required'
  const stars = (t.match(/\*/g) ?? []).length
  if (stars !== 2) return 'Put the word in *stars* once'
  const marked = /\*([^*]+)\*/.exec(t)?.[1] ?? ''
  if (marked.trim().toLowerCase() !== word.trim().toLowerCase()) return `The starred part must be "${word.trim()}"`
  return null
}

export function wordErrors(w: TopicWord): Partial<Record<'word' | 'meaning' | 'example' | 'example2' | 'collocations', string>> {
  const e: Partial<Record<'word' | 'meaning' | 'example' | 'example2' | 'collocations', string>> = {}
  if (!w.word.trim()) e.word = 'Required'
  else if (w.word.length > 80) e.word = 'At most 80 characters'
  if (!w.meaning.trim()) e.meaning = 'Required'
  else if (w.meaning.length > 200) e.meaning = 'At most 200 characters'
  const ex = exampleError(w.example, w.word)
  if (ex) e.example = ex
  if (w.example2?.trim()) {
    const ex2 = exampleError(w.example2, w.word)
    if (ex2) e.example2 = ex2
  }
  if (w.collocations.length > 4) e.collocations = 'At most 4'
  else if (w.collocations.some((c) => c.length > 40)) e.collocations = 'Each at most 40 characters'
  return e
}

export const plainExample = (s: string | null) => (s ?? '').replace(/\*/g, '')

export const blankWord = (): TopicWord => ({
  word: '',
  ipa: null,
  pos: 'noun',
  meaning: '',
  definition: null,
  example: '',
  example2: null,
  collocations: [],
  image_url: null,
  audio_url: null,
  audio_meta: null,
})

/** Lesson as sent to admin_save_topic_lesson (read-only fields dropped). */
export function lessonPayload(l: TopicLesson): TopicLesson {
  return {
    id: l.id,
    title: l.title.trim(),
    emoji: l.emoji,
    cover_url: l.cover_url,
    is_free: l.is_free,
    words: l.words.map((w) => ({
      id: w.id,
      word: w.word.trim(),
      ipa: w.ipa?.trim() || null,
      pos: w.pos,
      meaning: w.meaning.trim(),
      definition: w.definition?.trim() || null,
      example: w.example.trim(),
      example2: w.example2?.trim() || null,
      collocations: w.collocations.map((c) => c.trim()).filter(Boolean),
      image_url: w.image_url,
      audio_url: w.audio_url,
      audio_meta: w.audio_meta,
    })),
  }
}

/** Runs fn over items, `limit` at a time; onDone after each. */
export async function runPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>, onDone: () => void) {
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next++]
      try {
        await fn(item)
      } finally {
        onDone()
      }
    }
  })
  await Promise.all(workers)
}
