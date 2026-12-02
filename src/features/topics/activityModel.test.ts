import { describe, expect, it } from 'vitest'
import {
  audioTexts,
  blankContent,
  cleanContent,
  contentProblems,
  setAnswer,
  spoken,
  translatedStrings,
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
    expect(translatedStrings('dialogue', dialogue)).toEqual(['Order a coffee.', 'Hi!', 'Not English.', 'To go?', 'Means leave!'])
  })
})
