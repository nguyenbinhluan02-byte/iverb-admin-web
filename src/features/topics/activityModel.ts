// Useful phrases sets / dialogues of a topic (admin TASK-050, backend TASK-083).
// Pure helpers: blank content, the checks the database runs
// (private.topic_activity_problem), the sentences that need audio and the
// strings that are translated (private.topic_activity_strings).
// TASK-052 (backend TASK-088): kind 'ai', a spoken role-play with an AI.

export type ActivityKind = 'phrases' | 'dialogue' | 'ai'
export type Voice = 'uk-f' | 'uk-m'

export type ChoiceStep = { type: 'choose' | 'natural'; sentence?: string; who?: string; line?: string; options: string[]; answer: number; why?: (string | null)[] }
export type SentenceStep = { type: 'build' | 'type'; sentence: string; extra?: string[] }
export type PhraseStep = ChoiceStep | SentenceStep
export type PhraseContent = { ask: string; pattern: string; tip?: string; fills: string[]; steps: PhraseStep[] }
export type DialogueTurn = { them: string; options: string[]; answer: number; why?: (string | null)[] }
export type DialogueContent = {
  scenario: string
  other: string
  other_emoji?: string
  /** TASK-056 (BE TASK-094): picture of the place behind the two people on the intro; https url. */
  scene_image?: string | null
  /** TASK-056: avatar of the other person, shown instead of other_emoji; https url. */
  other_image?: string | null
  phrases?: string[]
  turns: DialogueTurn[]
}
export type AiMission = { goal: string; hint: string }
export type AiLevel = 'A1' | 'A2' | 'B1' | 'B2'
export type AiContent = {
  scenario: string
  other: string
  other_role: string
  other_emoji?: string
  /** TASK-056: avatar of the AI character, shown instead of other_emoji; https url. */
  other_image?: string | null
  /** AI-only details (menu, prices, rules); not shown to learners, not translated. */
  setting?: string
  opening: string
  missions: AiMission[]
  level: AiLevel
  voice: Voice
  /** TASK-089: vocabulary ids (vocab_items.id) to practise, from the topic's words; ≤10. */
  words?: number[]
}
export type ActivityContent = PhraseContent | DialogueContent | AiContent

export const AI_LEVELS: AiLevel[] = ['A1', 'A2', 'B1', 'B2']
export const AI_VOICES: { value: Voice; label: string }[] = [
  { value: 'uk-m', label: 'Male (UK)' },
  { value: 'uk-f', label: 'Female (UK)' },
]
export const blankMission = (): AiMission => ({ goal: '', hint: '' })

export const MAX_AI_WORDS = 10

export const STEP_TYPES: { value: PhraseStep['type']; label: string }[] = [
  { value: 'choose', label: 'Translate the bold part' },
  { value: 'natural', label: 'Most natural reply' },
  { value: 'build', label: 'Build the sentence' },
  { value: 'type', label: 'Listen and type' },
]

export const blankStep = (type: PhraseStep['type']): PhraseStep =>
  type === 'choose'
    ? { type, sentence: '', options: ['', '', ''], answer: 0, why: [null, '', ''] }
    : type === 'natural'
      ? { type, who: '', line: '', options: ['', '', ''], answer: 0, why: [null, '', ''] }
      : type === 'build'
        ? { type, sentence: '', extra: [] }
        : { type, sentence: '' }

export const blankContent = (kind: ActivityKind): ActivityContent =>
  kind === 'phrases'
    ? { ask: '', pattern: '', tip: '', fills: [], steps: [blankStep('choose'), blankStep('build'), blankStep('natural'), blankStep('type')] }
    : kind === 'ai'
      ? { scenario: '', other: '', other_role: '', other_emoji: '', setting: '', opening: '', missions: [blankMission()], level: 'A2', voice: 'uk-m' }
      : { scenario: '', other: '', other_emoji: '', phrases: [], turns: [{ them: '', options: ['', '', ''], answer: 0, why: [null, '', ''] }] }

/** Rows of the topic card: phrases + exercises, turns, or missions. */
export function activityMeta(kind: ActivityKind, c: ActivityContent): string {
  if (kind === 'phrases') {
    const s = c as PhraseContent
    return `${s.fills.length + 1} phrases · ${s.steps.length} exercises`
  }
  if (kind === 'ai') {
    const n = (c as AiContent).missions?.length ?? 0
    return `${n} ${n === 1 ? 'mission' : 'missions'}`
  }
  return `${(c as DialogueContent).turns?.length ?? 0} turns`
}

/** Changing the right answer moves the empty explanation slot with it. */
export function setAnswer<T extends { options: string[]; answer: number; why?: (string | null)[] }>(item: T, answer: number): T {
  const why = item.options.map((_, k) => (k === answer ? null : (item.why?.[k] ?? '')))
  return { ...item, answer, why }
}

const filled = (s: unknown, max: number) => typeof s === 'string' && s.trim() !== '' && s.length <= max
const starred = (s: string | undefined) => (s ?? '').match(/\*([^*]+)\*/)?.[1] ?? null

function choiceProblems(where: string, o: string[], answer: number, why?: (string | null)[]): string[] {
  const p: string[] = []
  if (o.length < 2 || o.length > 4 || !o.every((x) => filled(x, 120))) p.push(`${where}: 2–4 options, each 1–120 characters`)
  if (!(answer >= 0 && answer < o.length)) p.push(`${where}: pick the right option`)
  if (why && why.some((w, k) => k !== answer && w != null && w.length > 200)) p.push(`${where}: explanations up to 200 characters`)
  return p
}

/** Same rules as the database; [] when the content can be saved. */
export function contentProblems(kind: ActivityKind, c: ActivityContent): string[] {
  const p: string[] = []
  if (kind === 'phrases') {
    const s = c as PhraseContent
    if (!filled(s.ask, 120)) p.push('When someone asks: 1–120 characters')
    if (!/___/.test(s.pattern ?? '') || (s.pattern ?? '').length > 120) p.push('Pattern needs ___ (the blank), up to 120 characters')
    if ((s.tip ?? '').length > 200) p.push('Tip: up to 200 characters')
    if (s.fills.length < 2 || s.fills.length > 8 || !s.fills.every((f) => filled(f, 60))) p.push('Fill it with: 2–8 phrases, each 1–60 characters')
    if (!s.steps.length || s.steps.length > 10) p.push('Exercises: 1–10')
    s.steps.forEach((st, i) => {
      const w = `Exercise ${i + 1}`
      if (st.type === 'choose' || st.type === 'natural') {
        p.push(...choiceProblems(w, st.options, st.answer, st.why))
        if (st.type === 'choose') {
          if (!starred(st.sentence) || (st.sentence ?? '').length > 200) p.push(`${w}: put * around the part to translate`)
          else if (starred(st.sentence) !== st.options[st.answer]) p.push(`${w}: the starred part must equal the right option`)
        } else {
          if (!filled(st.line, 200)) p.push(`${w}: what they say, 1–200 characters`)
          if (!filled(st.who, 30)) p.push(`${w}: who says it, 1–30 characters`)
        }
      } else {
        if (!filled(st.sentence, 200) || (st.sentence ?? '').includes('*')) p.push(`${w}: sentence, 1–200 characters, no *`)
        if (st.type === 'build' && (st.extra ?? []).length > 4) p.push(`${w}: up to 4 extra tiles`)
      }
    })
  } else if (kind === 'ai') {
    const a = c as AiContent
    if (!filled(a.scenario, 300)) p.push('Scenario: 1–300 characters')
    if (!filled(a.other, 30)) p.push('AI name: 1–30 characters')
    if (!filled(a.other_role, 40)) p.push('AI role: 1–40 characters')
    if ((a.other_emoji ?? '').length > 16) p.push('Emoji: up to 16 characters')
    if ((a.setting ?? '').length > 1500) p.push('Hidden details: up to 1500 characters')
    if (!filled(a.opening, 200)) p.push('Opening line: 1–200 characters')
    if (!AI_LEVELS.includes(a.level ?? 'A2')) p.push('Level: A1, A2, B1 or B2')
    if (!['uk-m', 'uk-f'].includes(a.voice ?? 'uk-m')) p.push('Voice: male or female')
    const missions = a.missions ?? []
    if (missions.length < 1 || missions.length > 4) p.push('Missions: 1–4')
    const words = a.words
    if (words !== undefined && (!Array.isArray(words) || words.length > MAX_AI_WORDS
      || !words.every((w) => Number.isInteger(w) && w >= 1) || new Set(words).size !== words.length)) {
      p.push('words: up to 10 distinct vocabulary ids')
    }
    missions.forEach((m, i) => {
      if (!filled(m.goal, 80)) p.push(`Mission ${i + 1}: goal, 1–80 characters`)
      if (!filled(m.hint, 120)) p.push(`Mission ${i + 1}: hint, 1–120 characters`)
    })
  } else {
    const d = c as DialogueContent
    if (!filled(d.scenario, 300)) p.push('Scenario: 1–300 characters')
    if (!filled(d.other, 30)) p.push('Other person: 1–30 characters')
    if ((d.phrases ?? []).length > 5) p.push('Phrases you’ll use: up to 5')
    if (d.turns.length < 2 || d.turns.length > 12) p.push('Turns: 2–12')
    d.turns.forEach((t, i) => {
      if (!filled(t.them, 200)) p.push(`Turn ${i + 1}: what they say, 1–200 characters`)
      p.push(...choiceProblems(`Turn ${i + 1}`, t.options, t.answer, t.why))
    })
  }
  return p
}

/** Drops empty explanations / extra tiles / phrases before saving. */
export function cleanContent(kind: ActivityKind, c: ActivityContent): ActivityContent {
  const why = (w: (string | null)[] | undefined, answer: number) =>
    w ? w.map((x, k) => (k === answer || !x?.trim() ? null : x.trim())) : undefined
  if (kind === 'phrases') {
    const s = c as PhraseContent
    return {
      ask: s.ask.trim(), pattern: s.pattern.trim(), ...(s.tip?.trim() ? { tip: s.tip.trim() } : {}),
      fills: s.fills.map((f) => f.trim()).filter(Boolean),
      steps: s.steps.map((st) =>
        st.type === 'choose' || st.type === 'natural'
          ? { ...st, options: st.options.map((o) => o.trim()), why: why(st.why, st.answer) }
          : { ...st, sentence: (st.sentence ?? '').trim(), ...(st.type === 'build' ? { extra: (st.extra ?? []).map((e) => e.trim()).filter(Boolean) } : {}) },
      ),
    }
  }
  if (kind === 'ai') {
    const a = c as AiContent
    return {
      scenario: a.scenario.trim(), other: a.other.trim(), other_role: a.other_role.trim(),
      ...(a.other_emoji?.trim() ? { other_emoji: a.other_emoji.trim() } : {}),
      ...(a.other_image ? { other_image: a.other_image } : {}),
      ...(a.setting?.trim() ? { setting: a.setting.trim() } : {}),
      opening: a.opening.trim(),
      missions: a.missions.map((m) => ({ goal: m.goal.trim(), hint: m.hint.trim() })),
      level: a.level ?? 'A2',
      voice: a.voice ?? 'uk-m',
      // only known fields are kept (a stale use_words from an earlier draft is dropped)
      ...(a.words?.length ? { words: [...a.words] } : {}),
    }
  }
  const d = c as DialogueContent
  return {
    scenario: d.scenario.trim(), other: d.other.trim(), ...(d.other_emoji?.trim() ? { other_emoji: d.other_emoji.trim() } : {}),
    ...(d.scene_image ? { scene_image: d.scene_image } : {}),
    ...(d.other_image ? { other_image: d.other_image } : {}),
    phrases: (d.phrases ?? []).map((x) => x.trim()).filter(Boolean),
    turns: d.turns.map((t) => ({ ...t, them: t.them.trim(), options: t.options.map((o) => o.trim()), why: why(t.why, t.answer) })),
  }
}

/** Every sentence the app reads aloud, with its voice (as supabase/scripts/topics-activities.mjs). */
export function audioTexts(kind: ActivityKind, c: ActivityContent): [string, Voice][] {
  const out = new Map<string, Voice>()
  const add = (t: string | undefined, v: Voice = 'uk-f') => {
    if (t?.trim() && !out.has(t)) out.set(t, v)
  }
  if (kind === 'phrases') {
    const s = c as PhraseContent
    const [before, after = ''] = s.pattern.split('___')
    add(s.pattern)
    s.fills.forEach((f) => { add(f); add(before + f + after) })
    s.steps.forEach((st) => {
      if (st.type === 'choose') { add(st.options[st.answer]); add((st.sentence ?? '').replace(/\*/g, '')) }
      if (st.type === 'natural') { add(st.line, 'uk-m'); add(st.options[st.answer]) }
      if (st.type === 'build' || st.type === 'type') add(st.sentence)
    })
  } else if (kind === 'ai') {
    // only the AI's first line is pre-recorded; the rest is spoken live (Edge Function talk-ai)
    const a = c as AiContent
    add(a.opening, a.voice ?? 'uk-m')
  } else {
    ;(c as DialogueContent).turns.forEach((t) => { add(t.them, 'uk-m'); add(t.options[t.answer]) })
  }
  return [...out]
}

/** Text sent to TTS: "___" read as a short pause, no stars. */
export const spoken = (t: string) => t.replace(/_{2,}/g, '...').replace(/\*/g, '')

/** English strings shown translated in the app (same order as the database). */
export function translatedStrings(kind: ActivityKind, c: ActivityContent): string[] {
  const out: string[] = []
  const add = (s: string | null | undefined) => {
    const t = s?.trim()
    if (t && !out.includes(t)) out.push(t)
  }
  if (kind === 'phrases') {
    const s = c as PhraseContent
    add(s.ask); add(s.pattern); add(s.tip)
    s.fills.forEach(add)
    s.steps.forEach((st) => {
      if (st.type === 'choose' || st.type === 'build' || st.type === 'type') add(st.sentence)
      if (st.type === 'choose' || st.type === 'natural') (st.why ?? []).forEach(add)
    })
  } else if (kind === 'ai') {
    const a = c as AiContent
    add(a.scenario)
    ;(a.missions ?? []).forEach((m) => add(m.goal))
  } else {
    const d = c as DialogueContent
    add(d.scenario)
    // the right reply is the hint of a spoken dialogue (BE TASK-092)
    d.turns.forEach((t) => { add(t.them); add(t.options[t.answer]); (t.why ?? []).forEach(add) })
  }
  return out
}

/**
 * Look sent to "Generate with AI" for a character avatar (TASK-057): the
 * character's voice decides man / woman, so face and voice match. A dialogue's
 * other person always speaks with uk-m.
 */
export function avatarHint(voice: Voice, look: string): string {
  const who = voice === 'uk-f' ? 'a woman' : 'a man'
  const rest = look.trim()
  return rest ? `${who}, ${rest}` : who
}
