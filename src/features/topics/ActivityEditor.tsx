import { ChevronDown, ChevronUp, Globe, Plus, Search, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Segmented } from '@/components/Segmented'
import type { ActivityDraft } from '@/services/topicActivities'
import {
  AI_LEVELS,
  AI_VOICES,
  audioTexts,
  blankMission,
  blankStep,
  MAX_AI_WORDS,
  setAnswer,
  STEP_TYPES,
  type AiContent,
  type AiLevel,
  type ChoiceStep,
  type DialogueContent,
  type DialogueTurn,
  type PhraseContent,
  type PhraseStep,
  type Voice,
} from './activityModel'
import { SCENE_IMAGE } from '@/services/topics'
import { ImageDrop } from '../week-editor/ImageDrop'
import { AvatarField } from './AvatarField'
import { btnOutline } from './buttons'

// Phrase set / dialogue / AI role-play (TASK-052) editor (design "Admin Topic Practice" ①②, 2026-12-02).
// Edits a draft; the page saves it (audio for new sentences is made on save).

const inputCls = 'w-full rounded-[10px] border border-line-strong bg-card px-3 py-2 text-sm text-ink'
const label = 'text-xs font-bold text-muted'
/** A word of this topic's lessons that an AI role-play can practise (TASK-089). */
export type PickableWord = { id: number; word: string; meaning: string; lesson: string }

const iconBtn = 'flex size-7 items-center justify-center rounded-lg border border-line-strong bg-card disabled:opacity-40'

export function ActivityEditor({
  draft,
  onChange,
  problems,
  localesDone,
  onTranslations,
  onMove,
  onDelete,
  canUp,
  canDown,
  topicWords = [],
}: {
  draft: ActivityDraft
  onChange: (d: ActivityDraft) => void
  problems: string[]
  localesDone: number
  onTranslations?: () => void
  onMove: (dir: -1 | 1) => void
  onDelete: () => void
  canUp: boolean
  canDown: boolean
  topicWords?: PickableWord[]
}) {
  const texts = audioTexts(draft.kind, draft.content)
  const withAudio = texts.filter(([t]) => draft.audio[t]).length
  const set = (p: Partial<ActivityDraft>) => onChange({ ...draft, ...p })

  return (
    <div className="min-w-0 flex-[1_1_560px] overflow-hidden rounded-2xl border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <input aria-label="Emoji" value={draft.emoji ?? ''} maxLength={16} onChange={(e) => set({ emoji: e.target.value || null })}
            className="h-[38px] w-11 rounded-[10px] border border-line-strong text-center text-lg" />
          <input aria-label="Title" value={draft.title} maxLength={80} onChange={(e) => set({ title: e.target.value })}
            className="h-[38px] w-[260px] max-w-full rounded-[10px] border border-line-strong px-3 text-[15px] font-extrabold" />
          {/* TASK-051: dialogues are Free or Premium too (user 2026-12-02).
              TASK-059: AI role-plays are always Premium; Free users get free conversations + ads (App config). */}
          {draft.kind === 'ai' ? (
            <span className="rounded-full bg-brand/12 px-2.5 py-1 text-xs font-extrabold text-brand-deep"
              title="Every AI role-play is Premium. Free users use their free conversations, then ads (App config → Talk with AI).">
              Premium · free conversations + ads
            </span>
          ) : (
            <Segmented value={draft.is_free ? 'free' : 'premium'} onChange={(v) => set({ is_free: v === 'free' })}
              options={[{ value: 'free', label: 'Free' }, { value: 'premium', label: 'Premium' }]} />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-[3px] text-[11px] font-extrabold ${withAudio === texts.length ? 'bg-green/12 text-green-text' : 'bg-brand/12 text-brand-deep'}`}
            title="Sentences read aloud in the app. Missing audio is made when you save.">
            Audio {withAudio}/{texts.length}
          </span>
          <button type="button" className={`${btnOutline} px-2.5 py-1.5`} onClick={onTranslations} disabled={!onTranslations}
            title={onTranslations ? 'Translations' : 'Save first'}>
            <Globe size={14} />{localesDone + 1}/25 languages
          </button>
          <button type="button" className={`${btnOutline} px-2`} aria-label="Move up" onClick={() => onMove(-1)} disabled={!canUp}><ChevronUp size={15} /></button>
          <button type="button" className={`${btnOutline} px-2`} aria-label="Move down" onClick={() => onMove(1)} disabled={!canDown}><ChevronDown size={15} /></button>
          <button type="button" className={`${btnOutline} text-red-text`} aria-label="Delete" onClick={onDelete}><Trash2 size={14} /></button>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4">
        {problems.length > 0 && (
          <ul className="rounded-[10px] border border-red-text/30 bg-red-text/5 px-3 py-2 text-xs font-bold text-red-text">
            {problems.slice(0, 6).map((p) => <li key={p}>{p}</li>)}
            {problems.length > 6 && <li>+ {problems.length - 6} more</li>}
          </ul>
        )}
        {draft.kind === 'phrases' ? (
          <PhraseFields c={draft.content as PhraseContent} onChange={(content) => set({ content })} />
        ) : draft.kind === 'ai' ? (
          <AiFields c={draft.content as AiContent} topicWords={topicWords} onChange={(content) => {
            // another voice: the opening line is recorded again on save
            const old = draft.content as AiContent
            const audio = content.voice !== old.voice
              ? Object.fromEntries(Object.entries(draft.audio).filter(([t]) => t !== old.opening))
              : draft.audio
            set({ content, audio })
          }} />
        ) : (
          <DialogueFields c={draft.content as DialogueContent} onChange={(content) => set({ content })} />
        )}
      </div>
    </div>
  )
}

function Chips({ items, onChange, placeholder, max }: { items: string[]; onChange: (v: string[]) => void; placeholder: string; max: number }) {
  const [v, setV] = useState('')
  const add = () => {
    const t = v.trim()
    if (!t || items.includes(t) || items.length >= max) return
    onChange([...items, t])
    setV('')
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {items.map((t, k) => (
        <span key={t} className="flex items-center gap-1.5 rounded-full bg-page py-1.5 pr-2 pl-3 text-[13px] font-bold">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(items.filter((_, i) => i !== k))} className="text-subtle"><X size={12} strokeWidth={2.8} /></button>
        </span>
      ))}
      {items.length < max && (
        <input value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} onBlur={add}
          className="h-8 w-[180px] rounded-full border border-dashed border-line-strong px-3 text-[13px]" />
      )}
    </div>
  )
}

function Options({ item, onChange, rightLabel = 'Right answer' }: {
  item: { options: string[]; answer: number; why?: (string | null)[] }
  onChange: (p: { options: string[]; answer: number; why?: (string | null)[] }) => void
  rightLabel?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className={label}>Options · pick the right one; explain each wrong one (English, translated per language)</span>
      {item.options.map((o, k) => (
        <div key={k} className="flex items-center gap-2.5">
          <input type="radio" aria-label={`Option ${k + 1} is right`} checked={item.answer === k} onChange={() => onChange(setAnswer(item, k))} className="size-4 accent-green" />
          <input value={o} placeholder={`Option ${k + 1}`} aria-label={`Option ${k + 1}`}
            onChange={(e) => onChange({ ...item, options: item.options.map((x, i) => (i === k ? e.target.value : x)) })}
            className="h-[34px] min-w-0 flex-1 rounded-[9px] border border-line-strong px-2.5 text-[13px] font-bold" />
          {item.answer === k ? (
            <span className="flex-[1.4] text-xs font-extrabold text-green-text">{rightLabel}</span>
          ) : (
            <input value={item.why?.[k] ?? ''} placeholder="Why is this wrong?" aria-label={`Why option ${k + 1} is wrong`}
              onChange={(e) => onChange({ ...item, why: item.options.map((_, i) => (i === k ? e.target.value : (item.why?.[i] ?? (i === item.answer ? null : '')))) })}
              className="h-[34px] min-w-0 flex-[1.4] rounded-[9px] border border-line-strong px-2.5 text-[13px]" />
          )}
        </div>
      ))}
      <div className="flex gap-2">
        {item.options.length < 4 && (
          <button type="button" className="text-xs font-bold text-brand-deep" onClick={() => onChange({ ...item, options: [...item.options, ''], why: [...(item.why ?? item.options.map(() => '')), ''] })}>+ Option</button>
        )}
        {item.options.length > 2 && (
          <button type="button" className="text-xs font-bold text-muted" onClick={() => {
            const last = item.options.length - 1
            const answer = item.answer === last ? 0 : item.answer
            onChange(setAnswer({ ...item, options: item.options.slice(0, last), why: item.why?.slice(0, last) }, answer))
          }}>− Option</button>
        )}
      </div>
    </div>
  )
}

function Card({ title, children, onUp, onDown, onDelete, head }: {
  title: React.ReactNode; children: React.ReactNode; onUp?: () => void; onDown?: () => void; onDelete: () => void; head?: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-line bg-card">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <span className="text-[13px] font-extrabold">{title}</span>
        {head}
        <span className="flex-1" />
        <button type="button" className={iconBtn} aria-label="Move up" onClick={onUp} disabled={!onUp}><ChevronUp size={13} /></button>
        <button type="button" className={iconBtn} aria-label="Move down" onClick={onDown} disabled={!onDown}><ChevronDown size={13} /></button>
        <button type="button" className={`${iconBtn} text-red-text`} aria-label="Delete" onClick={onDelete}><Trash2 size={13} /></button>
      </div>
      <div className="flex flex-col gap-2.5 px-3.5 pb-3.5">{children}</div>
    </div>
  )
}

const moveIn = <T,>(a: T[], i: number, dir: -1 | 1) => {
  const b = [...a]
  ;[b[i], b[i + dir]] = [b[i + dir], b[i]]
  return b
}

function PhraseFields({ c, onChange }: { c: PhraseContent; onChange: (c: PhraseContent) => void }) {
  const set = (p: Partial<PhraseContent>) => onChange({ ...c, ...p })
  const setStep = (i: number, st: PhraseStep) => set({ steps: c.steps.map((x, k) => (k === i ? st : x)) })
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
        <label className="flex flex-col gap-1.5"><span className={label}>When someone asks · title of the set in the app</span>
          <input className={inputCls} value={c.ask} maxLength={120} onChange={(e) => set({ ask: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Pattern · use ___ for the blank</span>
          <input className={inputCls} value={c.pattern} maxLength={120} onChange={(e) => set({ pattern: e.target.value })} /></label>
      </div>
      <label className="flex flex-col gap-1.5"><span className={label}>Tip · English; translated per language</span>
        <textarea className={`${inputCls} min-h-14`} value={c.tip ?? ''} maxLength={200} onChange={(e) => set({ tip: e.target.value })} /></label>
      <div className="flex flex-col gap-2"><span className={label}>Fill it with · 2–8 words or phrases from this topic</span>
        <Chips items={c.fills} max={8} placeholder="Add a phrase, Enter" onChange={(fills) => set({ fills })} /></div>

      <div className="mt-1 flex items-center justify-between">
        <span className="text-[15px] font-extrabold">Exercises · {c.steps.length}</span>
        {c.steps.length < 10 && (
          <button type="button" className={`${btnOutline} px-2.5 py-1.5`} onClick={() => set({ steps: [...c.steps, blankStep('type')] })}><Plus size={14} />Exercise</button>
        )}
      </div>
      {c.steps.map((st, i) => (
        <Card key={i} title={i + 1}
          head={
            <select aria-label="Exercise type" value={st.type} onChange={(e) => setStep(i, blankStep(e.target.value as PhraseStep['type']))}
              className="h-8 rounded-lg border border-line-strong bg-card px-2 text-[13px] font-bold">
              {STEP_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          }
          onUp={i ? () => set({ steps: moveIn(c.steps, i, -1) }) : undefined}
          onDown={i < c.steps.length - 1 ? () => set({ steps: moveIn(c.steps, i, 1) }) : undefined}
          onDelete={() => set({ steps: c.steps.filter((_, k) => k !== i) })}>
          {st.type === 'choose' && (
            <>
              <label className="flex flex-col gap-1.5"><span className={label}>Sentence · put * around the part to translate (it must equal the right option)</span>
                <input className={inputCls} value={st.sentence ?? ''} maxLength={200} onChange={(e) => setStep(i, { ...st, sentence: e.target.value })} /></label>
              <Options item={st} onChange={(p) => setStep(i, { ...st, ...p } as ChoiceStep)} />
            </>
          )}
          {st.type === 'natural' && (
            <>
              <div className="grid grid-cols-[140px_1fr] gap-3">
                <label className="flex flex-col gap-1.5"><span className={label}>Who</span>
                  <input className={inputCls} value={st.who ?? ''} maxLength={30} placeholder="WAITER" onChange={(e) => setStep(i, { ...st, who: e.target.value })} /></label>
                <label className="flex flex-col gap-1.5"><span className={label}>They say</span>
                  <input className={inputCls} value={st.line ?? ''} maxLength={200} onChange={(e) => setStep(i, { ...st, line: e.target.value })} /></label>
              </div>
              <Options item={st} onChange={(p) => setStep(i, { ...st, ...p } as ChoiceStep)} rightLabel="Best reply" />
            </>
          )}
          {st.type === 'build' && (
            <div className="grid grid-cols-[2fr_1fr] gap-3">
              <label className="flex flex-col gap-1.5"><span className={label}>Sentence · tiles = its words</span>
                <input className={inputCls} value={st.sentence} maxLength={200} onChange={(e) => setStep(i, { ...st, sentence: e.target.value })} /></label>
              <label className="flex flex-col gap-1.5"><span className={label}>Extra tiles · up to 4, comma separated</span>
                <input className={inputCls} value={(st.extra ?? []).join(', ')} onChange={(e) => setStep(i, { ...st, extra: e.target.value.split(',').map((x) => x.trimStart()) })} /></label>
            </div>
          )}
          {st.type === 'type' && (
            <label className="flex flex-col gap-1.5"><span className={label}>Sentence · the learner hears it and types it</span>
              <input className={inputCls} value={st.sentence} maxLength={200} onChange={(e) => setStep(i, { ...st, sentence: e.target.value })} /></label>
          )}
        </Card>
      ))}
    </>
  )
}

function DialogueFields({ c, onChange }: { c: DialogueContent; onChange: (c: DialogueContent) => void }) {
  const set = (p: Partial<DialogueContent>) => onChange({ ...c, ...p })
  const setTurn = (i: number, t: DialogueTurn) => set({ turns: c.turns.map((x, k) => (k === i ? t : x)) })
  return (
    <>
      <div className="grid grid-cols-[1fr_140px_90px] gap-3">
        <label className="flex flex-col gap-1.5"><span className={label}>Scenario · English; translated</span>
          <input className={inputCls} value={c.scenario} maxLength={300} onChange={(e) => set({ scenario: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Other person</span>
          <input className={inputCls} value={c.other} maxLength={30} placeholder="BARISTA" onChange={(e) => set({ other: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Emoji</span>
          <input className={`${inputCls} text-center`} value={c.other_emoji ?? ''} maxLength={16} onChange={(e) => set({ other_emoji: e.target.value })} /></label>
      </div>
      {/* TASK-056: picture of the place, behind the two people on the intro */}
      <div className="flex items-start gap-4">
        <ImageDrop url={c.scene_image ?? null} onChange={(u) => set({ scene_image: u })} placeholder="Drop or click"
          className="aspect-[2/1] w-[280px] shrink-0" minSize={{ width: 1000, height: 500 }} compress={SCENE_IMAGE} />
        <div className="flex flex-col gap-1.5 pt-1">
          <span className={label}>Scene picture · optional</span>
          <span className="text-sm text-subtle">The place of the dialogue (e.g. inside a café), shown behind the two people on the intro. Wide, at least 1000×500, no text. Saved 1280 px wide (~100 KB). Empty: plain background.</span>
        </div>
      </div>
      <AvatarField url={c.other_image ?? null} onChange={(u) => set({ other_image: u })} name={c.other} voice="uk-m" />
      <div className="flex flex-col gap-2"><span className={label}>Phrases you’ll use · up to 5, shown on the intro</span>
        <Chips items={c.phrases ?? []} max={5} placeholder="Add a phrase, Enter" onChange={(phrases) => set({ phrases })} /></div>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-[15px] font-extrabold">Turns · {c.turns.length}</span>
        {c.turns.length < 12 && (
          <button type="button" className={`${btnOutline} px-2.5 py-1.5`}
            onClick={() => set({ turns: [...c.turns, { them: '', options: ['', '', ''], answer: 0, why: [null, '', ''] }] })}><Plus size={14} />Turn</button>
        )}
      </div>
      {c.turns.map((t, i) => (
        <Card key={i} title={`Turn ${i + 1}`}
          onUp={i ? () => set({ turns: moveIn(c.turns, i, -1) }) : undefined}
          onDown={i < c.turns.length - 1 ? () => set({ turns: moveIn(c.turns, i, 1) }) : undefined}
          onDelete={() => set({ turns: c.turns.filter((_, k) => k !== i) })}>
          <label className="flex flex-col gap-1.5"><span className={label}>{c.other || 'They'} say</span>
            <input className={inputCls} value={t.them} maxLength={200} onChange={(e) => setTurn(i, { ...t, them: e.target.value })} /></label>
          <Options item={t} onChange={(p) => setTurn(i, { ...t, ...p })} rightLabel="Best reply" />
        </Card>
      ))}
    </>
  )
}

const selectCls = 'h-[38px] rounded-[10px] border border-line-strong bg-card px-2 text-sm font-bold text-ink'

function AiFields({ c, onChange, topicWords }: { c: AiContent; onChange: (c: AiContent) => void; topicWords: PickableWord[] }) {
  const set = (p: Partial<AiContent>) => onChange({ ...c, ...p })
  const setMission = (i: number, p: Partial<AiContent['missions'][number]>) =>
    set({ missions: c.missions.map((m, k) => (k === i ? { ...m, ...p } : m)) })
  return (
    <>
      <label className="flex flex-col gap-1.5"><span className={label}>Scenario · what the learner is doing, e.g. “You are at a café. Order lunch.” English; translated</span>
        <textarea className={`${inputCls} min-h-14`} value={c.scenario} maxLength={300} onChange={(e) => set({ scenario: e.target.value })} /></label>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-3">
        <label className="flex flex-col gap-1.5"><span className={label}>AI name</span>
          <input className={inputCls} value={c.other} maxLength={30} placeholder="Tom" onChange={(e) => set({ other: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>AI role</span>
          <input className={inputCls} value={c.other_role} maxLength={40} placeholder="waiter" onChange={(e) => set({ other_role: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Emoji</span>
          <input className={`${inputCls} text-center`} value={c.other_emoji ?? ''} maxLength={16} onChange={(e) => set({ other_emoji: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Level</span>
          <select aria-label="Level" className={selectCls} value={c.level ?? 'A2'} onChange={(e) => set({ level: e.target.value as AiLevel })}>
            {AI_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Voice</span>
          <select aria-label="Voice" className={selectCls} value={c.voice ?? 'uk-m'} onChange={(e) => set({ voice: e.target.value as Voice })}>
            {AI_VOICES.map((v) => <option key={v.value} value={v.value}>{v.label}</option>)}
          </select></label>
      </div>
      <AvatarField url={c.other_image ?? null} onChange={(u) => set({ other_image: u })} name={c.other} role={c.other_role} voice={c.voice ?? 'uk-m'} />
      <label className="flex flex-col gap-1.5"><span className={label}>Opening line · the AI says it first (recorded on save)</span>
        <input className={inputCls} value={c.opening} maxLength={200} placeholder="Hi there! What can I get you?" onChange={(e) => set({ opening: e.target.value })} /></label>
      <label className="flex flex-col gap-1.5">
        <span className={label}>Hidden details for the AI · optional, up to 1500 characters</span>
        <textarea className={`${inputCls} min-h-24`} value={c.setting ?? ''} maxLength={1500}
          placeholder={'Menu: tomato soup £4, chicken sandwich £6, apple juice £2.\nThe kitchen closes at 3 pm.'}
          onChange={(e) => set({ setting: e.target.value })} />
        <span className="text-xs text-subtle">Only the AI reads this (menu, prices, rules) so it stays in role. Learners never see it and it is not translated. {(c.setting ?? '').length}/1500</span>
      </label>

      <AiWords c={c} onChange={onChange} topicWords={topicWords} />

      <div className="mt-1 flex items-center justify-between">
        <span className="text-[15px] font-extrabold">Missions · {c.missions.length}</span>
        {c.missions.length < 4 && (
          <button type="button" className={`${btnOutline} px-2.5 py-1.5`} onClick={() => set({ missions: [...c.missions, blankMission()] })}><Plus size={14} />Mission</button>
        )}
      </div>
      {c.missions.map((m, i) => (
        <Card key={i} title={`Mission ${i + 1}`}
          onUp={i ? () => set({ missions: moveIn(c.missions, i, -1) }) : undefined}
          onDown={i < c.missions.length - 1 ? () => set({ missions: moveIn(c.missions, i, 1) }) : undefined}
          onDelete={() => set({ missions: c.missions.filter((_, k) => k !== i) })}>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
            <label className="flex flex-col gap-1.5"><span className={label}>Goal · shown to the learner; translated</span>
              <input className={inputCls} value={m.goal} maxLength={80} placeholder="Order a drink" onChange={(e) => setMission(i, { goal: e.target.value })} /></label>
            <label className="flex flex-col gap-1.5"><span className={label}>Hint · an example sentence</span>
              <input className={inputCls} value={m.hint} maxLength={120} placeholder="Can I have an apple juice, please?" onChange={(e) => setMission(i, { hint: e.target.value })} /></label>
          </div>
        </Card>
      ))}
    </>
  )
}

/** "Words to practise": picked from the words of this topic's lessons (TASK-089). */
function AiWords({ c, onChange, topicWords }: { c: AiContent; onChange: (c: AiContent) => void; topicWords: PickableWord[] }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ids = c.words ?? []
  const byId = useMemo(() => new Map(topicWords.map((w) => [w.id, w])), [topicWords])
  const full = ids.length >= MAX_AI_WORDS
  const matches = topicWords
    .filter((w) => !ids.includes(w.id))
    .filter((w) => { const t = q.trim().toLowerCase(); return !t || w.word.toLowerCase().includes(t) || w.meaning.toLowerCase().includes(t) })
    .slice(0, 30)
  const setWords = (words: number[]) => onChange({ ...c, words })
  const add = (id: number) => { setWords([...ids, id]); setQ('') }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-extrabold">Words to practise · {ids.length}/{MAX_AI_WORDS}</span>
        <span className="text-xs text-subtle">Optional · from this topic’s lessons</span>
      </div>
      <p className="text-xs leading-relaxed text-subtle">Shown to learners before they start; the AI uses these words often. The AI keeps to this topic’s lesson words + simple English.</p>
      {ids.length > 0 && (
        <div className="flex flex-col gap-1">
          {ids.map((id, k) => {
            const w = byId.get(id)
            return (
              <div key={id} className="flex items-center gap-2 rounded-lg bg-page px-2.5 py-1.5 text-[13px]">
                <span className="w-4 text-xs font-extrabold text-subtle">{k + 1}</span>
                <span className="font-extrabold">{w?.word ?? `#${id}`}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{w ? `${w.meaning}${w.lesson ? ` · ${w.lesson}` : ''}` : 'not in this topic’s lessons'}</span>
                <button type="button" className={iconBtn} aria-label={`Move ${w?.word ?? id} up`} disabled={!k} onClick={() => setWords(moveIn(ids, k, -1))}><ChevronUp size={13} /></button>
                <button type="button" className={iconBtn} aria-label={`Move ${w?.word ?? id} down`} disabled={k === ids.length - 1} onClick={() => setWords(moveIn(ids, k, 1))}><ChevronDown size={13} /></button>
                <button type="button" className={`${iconBtn} text-red-text`} aria-label={`Remove ${w?.word ?? id}`} onClick={() => setWords(ids.filter((x) => x !== id))}><X size={13} /></button>
              </div>
            )
          })}
        </div>
      )}
      {!full && (
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtle" />
          <input value={q} aria-label="Find a word of this topic"
            placeholder={topicWords.length ? 'Find a word of this topic' : 'No saved words in this topic’s lessons yet'}
            disabled={!topicWords.length}
            onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
            onKeyDown={(e) => { if (e.key === 'Enter' && matches[0]) { e.preventDefault(); add(matches[0].id) } }}
            className={`${inputCls} pl-8`} />
          {open && matches.length > 0 && (
            <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-[10px] border border-line-strong bg-card py-1 shadow-[0_8px_24px_rgba(0,0,0,0.07)]">
              {matches.map((w) => (
                <li key={w.id}>
                  <button type="button" onMouseDown={(e) => { e.preventDefault(); add(w.id) }}
                    className="flex w-full items-baseline gap-2 px-3 py-1.5 text-left text-[13px] hover:bg-hover">
                    <span className="font-extrabold">{w.word}</span>
                    <span className="min-w-0 flex-1 truncate text-muted">{w.meaning}</span>
                    <span className="text-xs text-subtle">{w.lesson}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
