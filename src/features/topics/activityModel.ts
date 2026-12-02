// Useful phrases sets / dialogues of a topic (admin TASK-050, backend TASK-083).
// Pure helpers: blank content, the checks the database runs
// (private.topic_activity_problem), the sentences that need audio and the
// strings that are translated (private.topic_activity_strings).

export type ActivityKind = 'phrases' | 'dialogue'
export type Voice = 'uk-f' | 'uk-m'

export type ChoiceStep = { type: 'choose' | 'natural'; sentence?: string; who?: string; line?: string; options: string[]; answer: number; why?: (string | null)[] }
export type SentenceStep = { type: 'build' | 'type'; sentence: string; extra?: string[] }
export type PhraseStep = ChoiceStep | SentenceStep
export type PhraseContent = { ask: string; pattern: string; tip?: string; fills: string[]; steps: PhraseStep[] }
export type DialogueTurn = { them: string; options: string[]; answer: number; why?: (string | null)[] }
export type DialogueContent = { scenario: string; other: string; other_emoji?: string; phrases?: string[]; turns: DialogueTurn[] }
export type ActivityContent = PhraseContent | DialogueContent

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
    : { scenario: '', other: '', other_emoji: '', phrases: [], turns: [{ them: '', options: ['', '', ''], answer: 0, why: [null, '', ''] }] }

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
  const d = c as DialogueContent
  return {
    scenario: d.scenario.trim(), other: d.other.trim(), ...(d.other_emoji?.trim() ? { other_emoji: d.other_emoji.trim() } : {}),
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
  } else {
    const d = c as DialogueContent
    add(d.scenario)
    d.turns.forEach((t) => { add(t.them); (t.why ?? []).forEach(add) })
  }
  return out
}
