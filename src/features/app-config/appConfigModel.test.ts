import {
  FIELDS,
  fieldError,
  ordinal,
  parseNumberInput,
  saveLabel,
  type ChoiceField,
  type NumberField,
  type ToggleField,
} from './appConfigModel'

const field = (key: string) => FIELDS.find((f) => f.key === key)!
const lessons = field('lesson_interstitial_every') as NumberField

describe('appConfigModel', () => {
  it('ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 112].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '13th',
      '21st',
      '22nd',
      '112th',
    ])
  })

  it('notes: 0 turns things off', () => {
    expect(lessons.note(0)).toBe('Off · no full-screen ads')
    expect(lessons.note(1)).toBe('Ad on every lesson opened')
    expect(lessons.note(3)).toBe('Ad on every 3rd lesson opened')
    expect((field('lesson_native_ad_every') as NumberField).note(0)).toBe('Off · no ad cards')
    expect((field('lesson_native_ad_every') as NumberField).note(3)).toBe(
      'Ad card after every 3 lesson cards',
    )
    expect((field('question_interstitial_every') as NumberField).note(2)).toBe(
      'Ad on every 2nd story opened',
    )
    expect((field('story_native_ad_every') as NumberField).note(3)).toBe(
      'Ad card after every 3 questions',
    )
    expect((field('topic_banner_every') as NumberField).note(8)).toBe('Banner after every 8 steps')
    expect((field('topic_banner_every') as NumberField).note(0)).toBe('Off · no banners')
    expect((field('free_can_answer') as ToggleField).note(false)).toBe(
      'Off · premium and trial only',
    )
    expect((field('free_can_reply') as ToggleField).note(true)).toBe('On · everyone signed in')
    expect((field('reply_push_window_minutes') as NumberField).note(0)).toBe(
      'A push for every reply',
    )
    expect((field('reply_push_window_minutes') as NumberField).note(15)).toBe(
      'At most one push per answer every 15 minutes',
    )
    expect(fieldError(field('day_story_banner'), 1)).toBe('')
    expect(fieldError(field('day_story_banner'), 2)).toBe('Must be on or off')
    expect((field('answer_trial_days') as NumberField).note(0)).toBe('No trial')
    expect((field('lesson_preview_cards') as NumberField).note(1)).toBe(
      'First 1 card free, then Unlock',
    )
    expect((field('lesson_preview_cards') as NumberField).note(0)).toBe(
      'Off · lessons open to everyone',
    )
  })

  it('Topics levels: 4 choice fields, values 1–3 (TASK-058)', () => {
    for (const key of ['topic_tab_a1', 'topic_tab_a2', 'topic_tab_b1', 'topic_tab_b2'] as const) {
      const f = field(key)
      expect(f.kind).toBe('choice')
      expect(fieldError(f, 1)).toBe('')
      expect(fieldError(f, 3)).toBe('')
      expect(fieldError(f, 4)).toBe('Choose one of the options')
    }
  })

  it('Talk with AI: server ranges (TASK-052)', () => {
    const free = field('talk_ai_free_total') as NumberField
    const daily = field('talk_ai_premium_daily') as NumberField
    const turns = field('talk_ai_max_turns') as NumberField
    expect([free.min, free.max, daily.min, daily.max, turns.min, turns.max]).toEqual([
      0, 20, 1, 100, 4, 30,
    ])
    expect(fieldError(field('talk_ai_enabled'), 1)).toBe('')
    expect(fieldError(daily, 0)).toBe('Use a number from 1 to 100')
    expect(parseNumberInput('', turns)).toBe(4)
    expect(free.note(0)).toBe('Off · Premium only')
    expect(free.note(1)).toBe('1 free conversation in total')
    const ads = field('talk_ai_ad_daily') as NumberField
    expect([ads.min, ads.max]).toEqual([0, 20])
    expect(ads.note(0)).toBe('Off · no ads')
    expect(ads.note(1)).toBe('Up to 1 ad in each period')
    expect(ads.note(3)).toBe('Up to 3 ads in each period')
    const period = field('talk_ai_ad_period') as ChoiceField
    expect(period.kind).toBe('choice')
    expect(period.options.map((o) => o.value)).toEqual([1, 2, 3, 0])
    expect(fieldError(period, 0)).toBe('')
    expect(fieldError(field('talk_ai_ad_enabled'), 2)).toBe('Must be on or off')
    expect((field('talk_ai_ad_enabled') as ToggleField).note(true)).toBe(
      'On · ad for one more conversation',
    )
  })

  it('dialogue speak pass: server range (TASK-054)', () => {
    const pass = field('dialogue_speak_pass') as NumberField
    expect([pass.min, pass.max]).toEqual([30, 100])
    expect(fieldError(pass, 20)).toBe('Use a number from 30 to 100')
    expect(pass.note(60)).toBe('At least 60% of the reply’s words')
    expect(pass.note(100)).toBe('Every word of the reply')
  })

  it('dialogue AI check toggle (TASK-055)', () => {
    const ai = field('dialogue_ai_check') as ToggleField
    expect(ai.kind).toBe('toggle')
    expect(ai.note(true)).toBe('On · checked by meaning')
    expect(ai.note(false)).toBe('Off · word matching on the phone')
  })

  it('number input keeps digits and clamps', () => {
    expect(parseNumberInput('', lessons)).toBe(0)
    expect(parseNumberInput('7a', lessons)).toBe(7)
    expect(parseNumberInput('99', lessons)).toBe(20)
  })

  it('validates like the server', () => {
    expect(fieldError(field('privacy_url'), 'https://example.com/p')).toBe('')
    expect(fieldError(field('privacy_url'), 'http://example.com')).toBe(
      'Must be a full https:// link',
    )
    expect(fieldError(field('terms_url'), 'https://nodot')).not.toBe('')
    expect(fieldError(lessons, 21)).not.toBe('')
    expect(fieldError(lessons, 20)).toBe('')
  })

  it('save label', () => {
    expect(saveLabel(0, false)).toBe('Saved')
    expect(saveLabel(2, true)).toBe('Fix errors to save')
    expect(saveLabel(1, false)).toBe('Save 1 change')
    expect(saveLabel(3, false)).toBe('Save 3 changes')
  })
})
