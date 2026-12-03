import { describe, expect, it } from 'vitest'
import {
  activityMeta,
  avatarHint,
  audioTexts,
  blankContent,
  cleanContent,
  contentProblems,
  setAnswer,
  spoken,
  translatedStrings,
  type AiContent,
  type DialogueContent,
  type PhraseContent,
} from './activityModel'

const set: PhraseContent = {
  ask: 'What would you like?',
  pattern: 'I’d like ___, please.',
  tip: 'More polite than “I want”.',
  fills: ['a cup of tea', 'some water'],
  steps: [
    { type: 'choose', sentence: '*I’d like* a cup of tea, please.', options: ['I’d like', 'I like'], answer: 0, why: [null, '“I like” is general.'] },
    { type: 'natural', who: 'WAITER', line: 'Anything to drink?', options: ['Some water, please.', 'Give me water.'], answer: 0, why: [null, ''] },
    { type: 'build', sentence: 'I’d like some water, please.', extra: ['want', ' '] },
    { type: 'type', sentence: 'I’d like a cup of tea, please.' },
  ],
}

const dialogue: DialogueContent = {
  scenario: 'Order a coffee.',
  other: 'BARISTA',
  turns: [
    { them: 'Hi!', options: ['Hi, a latte, please.', 'Latte me.'], answer: 0, why: [null, 'Not English.'] },
    { them: 'To go?', options: ['Go away.', 'Yes, to go, please.'], answer: 1, why: ['Means leave!', null] },
  ],
}

describe('contentProblems', () => {
  it('accepts valid content', () => {
    expect(contentProblems('phrases', set)).toEqual([])
    expect(contentProblems('dialogue', dialogue)).toEqual([])
  })
  it('needs ___ in the pattern and the starred answer', () => {
    const bad = { ...set, pattern: 'I like it', steps: [{ ...set.steps[0], answer: 1 }] } as PhraseContent
    expect(contentProblems('phrases', bad)).toEqual([
      'Pattern needs ___ (the blank), up to 120 characters',
      'Exercise 1: the starred part must equal the right option',
    ])
  })
  it('flags blank content', () => {
    expect(contentProblems('phrases', blankContent('phrases')).length).toBeGreaterThan(3)
    expect(contentProblems('dialogue', blankContent('dialogue'))).toContain('Turns: 2–12')
  })
})

describe('setAnswer', () => {
  it('moves the empty explanation to the new answer', () => {
    expect(setAnswer({ options: ['a', 'b', 'c'], answer: 0, why: [null, 'x', 'y'] }, 2).why).toEqual(['', 'x', null])
  })
})

describe('cleanContent', () => {
  it('drops empty explanations and extra tiles', () => {
    const c = cleanContent('phrases', set) as PhraseContent
    expect(c.steps[1]).toMatchObject({ why: [null, null] })
    expect(c.steps[2]).toMatchObject({ extra: ['want'] })
  })
  it('keeps the dialogue scene picture only when set (TASK-056)', () => {
    const url = 'https://x.supabase.co/storage/v1/object/public/lesson-media/cafe.webp'
    expect(cleanContent('dialogue', { ...dialogue, scene_image: url })).toMatchObject({ scene_image: url })
    expect(cleanContent('dialogue', { ...dialogue, scene_image: null })).not.toHaveProperty('scene_image')
    expect(translatedStrings('dialogue', { ...dialogue, scene_image: url })).not.toContain(url)
  })
  it('keeps the character avatar for dialogue and ai (TASK-056)', () => {
    const url = 'https://x.supabase.co/storage/v1/object/public/lesson-media/a.webp'
    expect(cleanContent('dialogue', { ...dialogue, other_image: url })).toMatchObject({ other_image: url })
    expect(cleanContent('ai', { ...ai, other_image: url })).toMatchObject({ other_image: url })
    expect(cleanContent('ai', { ...ai, other_image: null })).not.toHaveProperty('other_image')
  })
})

describe('audioTexts', () => {
  it('lists every sentence read aloud with its voice', () => {
    const a = new Map(audioTexts('phrases', set))
    expect(a.get('I’d like ___, please.')).toBe('uk-f')
    expect(a.get('I’d like some water, please.')).toBe('uk-f')
    expect(a.get('Anything to drink?')).toBe('uk-m')
    expect(a.get('I’d like a cup of tea, please.')).toBe('uk-f')
    expect(new Map(audioTexts('dialogue', dialogue)).get('To go?')).toBe('uk-m')
  })
  it('reads ___ as a pause', () => expect(spoken('I’d like ___, please.')).toBe('I’d like ..., please.'))
})

describe('translatedStrings', () => {
  it('matches the database order', () => {
    expect(translatedStrings('phrases', set)).toEqual([
      'What would you like?', 'I’d like ___, please.', 'More polite than “I want”.', 'a cup of tea', 'some water',
      '*I’d like* a cup of tea, please.', '“I like” is general.', 'I’d like some water, please.', 'I’d like a cup of tea, please.',
    ])
    expect(translatedStrings('dialogue', dialogue)).toEqual([
      'Order a coffee.', 'Hi!', 'Hi, a latte, please.', 'Not English.', 'To go?', 'Yes, to go, please.', 'Means leave!',
    ])
  })
})

// TASK-052: Talk with AI (kind 'ai', BE TASK-088)
const ai: AiContent = {
  scenario: 'You are at a café. Order lunch.',
  other: 'Tom',
  other_role: 'waiter',
  other_emoji: '🧑‍🍳',
  setting: 'Menu: soup £4, sandwich £6.',
  opening: 'Hi! What can I get you?',
  missions: [
    { goal: 'Order a drink', hint: 'Can I have an apple juice, please?' },
    { goal: 'Ask the price', hint: 'How much is the soup?' },
  ],
  level: 'A2',
  voice: 'uk-f',
}

describe('ai role-play', () => {
  it('blank content starts with one mission, A2, male voice', () => {
    const b = blankContent('ai') as AiContent
    expect(b).toMatchObject({ level: 'A2', voice: 'uk-m', missions: [{ goal: '', hint: '' }] })
    expect(contentProblems('ai', b)).toEqual([
      'Scenario: 1–300 characters',
      'AI name: 1–30 characters',
      'AI role: 1–40 characters',
      'Opening line: 1–200 characters',
      'Mission 1: goal, 1–80 characters',
      'Mission 1: hint, 1–120 characters',
    ])
  })
  it('accepts valid content and mirrors the database limits', () => {
    expect(contentProblems('ai', ai)).toEqual([])
    const bad: AiContent = {
      ...ai,
      scenario: 'x'.repeat(301),
      other: '   ',
      other_role: 'x'.repeat(41),
      other_emoji: 'x'.repeat(17),
      setting: 'x'.repeat(1501),
      opening: 'x'.repeat(201),
      missions: [...ai.missions, ...ai.missions, { goal: 'x'.repeat(81), hint: 'x'.repeat(121) }],
      level: 'C1' as AiContent['level'],
      voice: 'us-m' as AiContent['voice'],
    }
    expect(contentProblems('ai', bad)).toEqual([
      'Scenario: 1–300 characters',
      'AI name: 1–30 characters',
      'AI role: 1–40 characters',
      'Emoji: up to 16 characters',
      'Hidden details: up to 1500 characters',
      'Opening line: 1–200 characters',
      'Level: A1, A2, B1 or B2',
      'Voice: male or female',
      'Missions: 1–4',
      'Mission 5: goal, 1–80 characters',
      'Mission 5: hint, 1–120 characters',
    ])
    expect(contentProblems('ai', { ...ai, missions: [] })).toEqual(['Missions: 1–4'])
  })
  it('cleanContent trims and drops empty optional fields', () => {
    const c = cleanContent('ai', { ...ai, other: ' Tom ', other_emoji: ' ', setting: '  ', missions: [{ goal: ' Order ', hint: ' Hi. ' }] })
    expect(c).toEqual({
      scenario: ai.scenario, other: 'Tom', other_role: 'waiter', opening: ai.opening,
      missions: [{ goal: 'Order', hint: 'Hi.' }], level: 'A2', voice: 'uk-f',
    })
    expect(cleanContent('ai', ai)).toMatchObject({ other_emoji: '🧑‍🍳', setting: 'Menu: soup £4, sandwich £6.' })
  })
  it('only the opening line is recorded, in the chosen voice', () => {
    expect(audioTexts('ai', ai)).toEqual([['Hi! What can I get you?', 'uk-f']])
    expect(audioTexts('ai', { ...ai, voice: 'uk-m' })).toEqual([['Hi! What can I get you?', 'uk-m']])
  })
  it('translates the scenario then each mission goal, deduplicated', () => {
    expect(translatedStrings('ai', ai)).toEqual(['You are at a café. Order lunch.', 'Order a drink', 'Ask the price'])
    const dup = { ...ai, missions: [...ai.missions, { goal: ' Order a drink ', hint: 'x' }] }
    expect(translatedStrings('ai', dup)).toEqual(['You are at a café. Order lunch.', 'Order a drink', 'Ask the price'])
  })
  it('meta counts missions', () => {
    expect(activityMeta('ai', ai)).toBe('2 missions')
    expect(activityMeta('dialogue', dialogue)).toBe('2 turns')
    expect(activityMeta('phrases', set)).toBe('3 phrases · 4 exercises')
  })
})

// TASK-089: words to practise (use_words dropped, user 2026-12-02)
describe('ai words', () => {
  it('mirrors the database rules', () => {
    expect(contentProblems('ai', { ...ai, words: [3, 7] })).toEqual([])
    expect(contentProblems('ai', { ...ai, words: [3, 3] })).toEqual(['words: up to 10 distinct vocabulary ids'])
    expect(contentProblems('ai', { ...ai, words: [0] })).toEqual(['words: up to 10 distinct vocabulary ids'])
    expect(contentProblems('ai', { ...ai, words: [1.5] })).toEqual(['words: up to 10 distinct vocabulary ids'])
    expect(contentProblems('ai', { ...ai, words: Array.from({ length: 11 }, (_, i) => i + 1) })).toEqual(['words: up to 10 distinct vocabulary ids'])
  })
  it('cleanContent keeps words in order, omits them when none, drops a stale use_words', () => {
    const stale = { ...ai, words: [9, 4], use_words: 1 } as AiContent
    const c = cleanContent('ai', stale)
    expect(c).toMatchObject({ words: [9, 4] })
    expect('use_words' in c).toBe(false)
    expect('words' in cleanContent('ai', { ...ai, words: [] })).toBe(false)
  })
  it('words change neither audio nor translations', () => {
    const w = { ...ai, words: [1, 2] }
    expect(audioTexts('ai', w)).toEqual(audioTexts('ai', ai))
    expect(translatedStrings('ai', w)).toEqual(translatedStrings('ai', ai))
  })
})

describe('avatarHint', () => {
  it('starts with the gender of the voice', () => {
    expect(avatarHint('uk-m', '')).toBe('a man')
    expect(avatarHint('uk-f', '  short curly hair ')).toBe('a woman, short curly hair')
  })
})
