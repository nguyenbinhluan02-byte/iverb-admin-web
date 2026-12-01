import { describe, expect, it } from 'vitest'
import type { TopicRow } from '@/services/topics'
import { accessSummary, blankWord, exampleError, lessonPayload, monogram, runPool, topicStats, wordErrors } from './topicsModel'

const row = (over: Partial<TopicRow>): TopicRow => ({
  id: 1, slug: 'food', title: 'Food', description: null, emoji: null, color: null, cover_url: null,
  category: null, level: null, status: 'published', position: 0, lessons: 6, free_lessons: 1, words: 48, images: 16, locales_done: 1,
  ...over,
})

describe('topicStats', () => {
  it('sums words, images and translations', () => {
    const s = topicStats([row({}), row({ id: 2, words: 40, images: 0, locales_done: 24, status: 'draft' })])
    expect(s).toMatchObject({ topics: 2, published: 1, words: 88, images: 16, missingImages: 72, topicsToTranslate: 1 })
    // (48 × 2 + 40 × 25) / (88 × 25)
    expect(s.translatedPct).toBe(50)
  })
})

describe('accessSummary', () => {
  it('free / premium / mixed', () => {
    expect(accessSummary({ lessons: 6, free_lessons: 6 }).main).toBe('All free')
    expect(accessSummary({ lessons: 6, free_lessons: 0 }).main).toBe('All Premium')
    expect(accessSummary({ lessons: 6, free_lessons: 1 })).toMatchObject({ main: '1 free', sub: '5 Premium' })
  })
})

describe('exampleError', () => {
  it('needs the word in stars once', () => {
    expect(exampleError('I eat *breakfast*.', 'breakfast')).toBeNull()
    expect(exampleError('*Breakfast* is ready.', 'breakfast')).toBeNull()
    expect(exampleError('I eat breakfast.', 'breakfast')).toMatch(/stars/)
    expect(exampleError('I *ate* breakfast.', 'breakfast')).toMatch(/must be "breakfast"/)
    expect(exampleError('', 'x')).toBe('Required')
  })
})

describe('wordErrors', () => {
  it('checks required fields and the optional second example', () => {
    const w = { ...blankWord(), word: 'cup', meaning: 'a small container', example: 'A *cup* of tea.', example2: 'no stars' }
    expect(wordErrors(w)).toEqual({ example2: 'Put the word in *stars* once' })
    expect(wordErrors({ ...w, example2: '', collocations: ['a', 'b', 'c', 'd', 'e'] })).toEqual({ collocations: 'At most 4' })
  })
})

describe('lessonPayload', () => {
  it('trims and drops read-only fields', () => {
    const p = lessonPayload({
      id: 3, title: ' Meals ', emoji: null, cover_url: null, is_free: true,
      words: [{ ...blankWord(), id: 9, word: ' cup ', meaning: 'm', example: 'A *cup*.', collocations: [' a cup of ', ''], locales_done: 3 }],
    })
    expect(p.title).toBe('Meals')
    expect(p.words[0]).toMatchObject({ id: 9, word: 'cup', collocations: ['a cup of'] })
    expect(p.words[0]).not.toHaveProperty('locales_done')
  })
})

describe('helpers', () => {
  it('monogram', () => expect(monogram(' food')).toBe('F'))
  it('runPool runs all with a limit', async () => {
    let running = 0, max = 0, done = 0
    await runPool([1, 2, 3, 4, 5], 2, async () => {
      running++; max = Math.max(max, running)
      await new Promise((r) => setTimeout(r, 5))
      running--
    }, () => done++)
    expect(done).toBe(5)
    expect(max).toBe(2)
  })
})
