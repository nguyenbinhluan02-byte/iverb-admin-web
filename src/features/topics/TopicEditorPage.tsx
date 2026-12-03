import { ArrowLeft, ChevronDown, ChevronUp, Globe, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { Segmented } from '@/components/Segmented'
import { errorMessage } from '@/lib/errors'
import {
  useDeleteLesson,
  useMoveLesson,
  useSaveLesson,
  useSaveTopic,
  useTopic,
  TOPIC_LEVELS,
  type TopicDetail,
  type TopicLesson,
  type TopicLevel,
  type TopicStatus,
  type TopicWord,
} from '@/services/topics'
import {
  useDeleteActivity,
  useMoveActivity,
  useSaveActivity,
  useTopicActivities,
  withAudio,
  type ActivityDraft,
  type TopicActivity,
} from '@/services/topicActivities'
import { ActivityEditor, type PickableWord } from './ActivityEditor'
import { ActivityTranslations } from './ActivityTranslations'
import { activityMeta, blankContent, cleanContent, contentProblems, type ActivityKind } from './activityModel'
import { btnBrand, btnDark, btnOutline } from './buttons'
import { BulkModal, IconField, IconGeneratorModal, TopicIcon } from './parts'
import { blankWord, lessonPayload, plainExample, TOPIC_COLORS } from './topicsModel'
import { useBulk } from './useBulk'
import { WordDrawer } from './WordDrawer'

// Topic editor (design Quiz Admin v3 → Topics → topic): settings, lessons,
// words of the selected lesson; word drawer; AI icons; bulk images / translations.
// TASK-050: Useful phrases sets + dialogue (design "Admin Topic Practice").
// TASK-052: Talk with AI role-plays (kind 'ai'), same list + editor.

const draftOfActivity = (a: TopicActivity): ActivityDraft => ({
  id: a.id, kind: a.kind, title: a.title, emoji: a.emoji, is_free: a.is_free, content: structuredClone(a.content), audio: a.audio,
})

const KIND_SAVED: Record<ActivityKind, string> = { phrases: 'Phrase set saved', dialogue: 'Dialogue saved', ai: 'AI role-play saved' }
const KIND_EMOJI: Record<ActivityKind, string> = { phrases: '💬', dialogue: '🗣️', ai: '🤖' }

const inputCls = 'w-full rounded-[10px] border border-line-strong bg-card px-3 py-2.5 text-sm text-ink'
const label = 'text-xs font-bold text-muted'

type TopicDraft = Pick<TopicDetail, 'title' | 'description' | 'category' | 'level' | 'color' | 'cover_url' | 'status' | 'emoji'>

const draftOf = (t: TopicDetail): TopicDraft => ({
  title: t.title, description: t.description, category: t.category, level: t.level, color: t.color, cover_url: t.cover_url, status: t.status, emoji: t.emoji,
})

export function TopicEditorPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const { data: topic, isPending, error } = useTopic(id)
  const saveTopic = useSaveTopic()
  const saveLesson = useSaveLesson(id)
  const moveLesson = useMoveLesson()
  const deleteLesson = useDeleteLesson()
  const bulk = useBulk()

  const [draft, setDraft] = useState<TopicDraft | null>(null)
  const [sel, setSel] = useState(0)
  const [lesson, setLesson] = useState<TopicLesson | null>(null)
  const [lessonDirty, setLessonDirty] = useState(false)
  const [ai, setAi] = useState<{ kind: 'topic' | 'lesson'; title: string } | null>(null)
  const [word, setWord] = useState<{ index: number | null; word: TopicWord } | null>(null)
  // phrase set / dialogue in the right panel (null: a lesson)
  const { data: activities = [] } = useTopicActivities(id)
  const saveAct = useSaveActivity(id)
  const moveAct = useMoveActivity(id)
  const deleteAct = useDeleteActivity(id)
  const [actId, setActId] = useState<number | 'new' | null>(null)
  const [act, setAct] = useState<ActivityDraft | null>(null)
  const [actDirty, setActDirty] = useState(false)
  const [actBusy, setActBusy] = useState(false)
  const [trFor, setTrFor] = useState<{ id: number; title: string } | null>(null)

  // Fresh server copy of the selected activity → draft (unless being edited).
  useEffect(() => {
    if (typeof actId !== 'number' || actDirty) return
    const a = activities.find((x) => x.id === actId)
    setAct(a ? draftOfActivity(a) : null)
    if (!a) setActId(null)
  }, [activities, actId, actDirty])

  // Fresh server copy → drafts (keeps unsaved topic edits).
  useEffect(() => {
    if (!topic) return
    setDraft((d) => d ?? draftOf(topic))
    const l = topic.lessons[Math.min(sel, Math.max(topic.lessons.length - 1, 0))]
    setLesson(l ? structuredClone(l) : null)
    setLessonDirty(false)
  }, [topic, sel])

  if (isPending) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-brand" /></div>
  if (error || !topic || !draft) return <p className="text-red-text">{errorMessage(error ?? 'not_found')}</p>

  const topicDirty = JSON.stringify(draft) !== JSON.stringify(draftOf(topic))
  const sets = activities.filter((a) => a.kind === 'phrases')
  const dialogues = activities.filter((a) => a.kind === 'dialogue')
  const aiTalks = activities.filter((a) => a.kind === 'ai')
  // saved words of the topic's lessons (vocab ids) for an AI role-play to practise (TASK-089)
  const topicWords: PickableWord[] = []
  for (const l of topic.lessons) {
    for (const w of l.words) {
      if (w.id && !topicWords.some((x) => x.id === w.id)) topicWords.push({ id: w.id, word: w.word, meaning: w.meaning, lesson: l.title })
    }
  }
  const countOf = (kind: ActivityKind) => (kind === 'phrases' ? sets : kind === 'ai' ? aiTalks : dialogues).length
  const actRow = typeof actId === 'number' ? activities.find((a) => a.id === actId) : undefined
  const actProblems = act ? contentProblems(act.kind, act.content) : []

  /** Checks, makes the missing audio, saves; returns the saved id. */
  const persistActivity = async (d: ActivityDraft, quiet = false) => {
    const problems = contentProblems(d.kind, d.content)
    if (!d.title.trim()) problems.unshift('The title is empty')
    if (problems.length) {
      toast.error(problems[0])
      throw new Error(problems[0])
    }
    setActBusy(true)
    try {
      const content = cleanContent(d.kind, d.content)
      const audio = await withAudio(d.kind, content, d.audio)
      const rows = await saveAct.mutateAsync({ ...d, title: d.title.trim(), content, audio })
      const saved = d.id ?? Math.max(...rows.filter((r) => r.kind === d.kind).map((r) => r.id))
      setActDirty(false)
      setActId(saved)
      if (!quiet) toast.success(KIND_SAVED[d.kind])
      return saved
    } catch (e) {
      toast.error(errorMessage(e))
      throw e
    } finally {
      setActBusy(false)
    }
  }

  /** Leaves the current activity: unsaved changes are saved first (kept on screen if invalid). */
  const leaveActivity = async () => {
    if (act && actDirty) await persistActivity(act, true)
  }

  const openActivity = async (a: TopicActivity) => {
    if (a.id === actId) return
    try {
      if (lessonDirty && lesson) await persistLesson(lesson, true)
      await leaveActivity()
    } catch {
      return
    }
    setActDirty(false)
    setAct(draftOfActivity(a))
    setActId(a.id)
  }

  const newActivity = async (kind: ActivityKind) => {
    try {
      if (lessonDirty && lesson) await persistLesson(lesson, true)
      await leaveActivity()
    } catch {
      return
    }
    const n = countOf(kind)
    setAct({
      kind,
      title: kind === 'phrases' ? `Phrase set ${n + 1}` : kind === 'ai' ? 'Talk with AI' : 'Dialogue',
      emoji: null,
      // sets 1–3 free by default; a new dialogue / AI role-play starts Premium (admin can make it free)
      is_free: kind === 'phrases' && n < 3,
      content: blankContent(kind),
      audio: {},
    })
    setActDirty(true)
    setActId('new')
  }

  const removeActivity = () => {
    if (!act) return
    if (!act.id) { setActId(null); setAct(null); setActDirty(false); return }
    if (!window.confirm(`Delete "${act.title}"? Learners' progress in it is lost.`)) return
    deleteAct.mutate(act.id, {
      onSuccess: () => { setActId(null); setAct(null); setActDirty(false); toast.success('Deleted') },
      onError: (e) => toast.error(errorMessage(e)),
    })
  }

  const shiftActivity = (dir: -1 | 1) => {
    if (!actRow) return
    moveAct.mutate({ id: actRow.id, position: actRow.position + dir }, { onError: (e) => toast.error(errorMessage(e)) })
  }
  const lessons = topic.lessons
  const totalWords = lessons.reduce((a, l) => a + l.words.length, 0)
  const missing = lessons.reduce((a, l) => a + l.words.filter((w) => !w.image_url).length, 0)
  const freeN = lessons.filter((l) => l.is_free).length

  const set = (p: Partial<TopicDraft>) => setDraft((d) => (d ? { ...d, ...p } : d))
  const setL = (p: Partial<TopicLesson>) => {
    setLesson((l) => (l ? { ...l, ...p } : l))
    setLessonDirty(true)
  }

  const persistLesson = async (l: TopicLesson, quiet = false) => {
    try {
      const t = await saveLesson.mutateAsync(lessonPayload(l))
      if (!quiet) toast.success('Lesson saved')
      return t
    } catch (e) {
      toast.error(errorMessage(e))
      throw e
    }
  }

  const save = async () => {
    try {
      if (topicDirty) {
        if (!draft.title.trim()) return toast.error('The topic needs a title.')
        await saveTopic.mutateAsync({ id, ...draft, title: draft.title.trim() })
      }
      if (lessonDirty && lesson) await persistLesson(lesson, true)
      if (actDirty && act) await persistActivity(act, true)
      toast.success('Saved')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const pick = async (i: number) => {
    if (i === sel && actId == null) return
    try {
      await leaveActivity()
    } catch {
      return
    }
    setActId(null)
    setAct(null)
    if (i === sel) return
    if (lessonDirty && lesson) await persistLesson(lesson, true).catch(() => null)
    setSel(i)
  }

  const addLesson = async () => {
    const t = await persistLesson({ title: `Lesson ${lessons.length + 1}`, emoji: null, cover_url: null, is_free: false, words: [] }, true).catch(() => null)
    if (t) setSel(t.lessons.length - 1)
  }

  const removeLesson = () => {
    if (!lesson?.id) return
    if (!window.confirm(`Delete "${lesson.title}"? Its words stay in the word bank; learners' progress in this lesson is lost.`)) return
    deleteLesson.mutate(lesson.id, {
      onSuccess: () => { setSel((s) => Math.max(0, s - 1)); toast.success('Lesson deleted') },
      onError: (e) => toast.error(errorMessage(e)),
    })
  }

  const shift = (dir: -1 | 1) => {
    if (!lesson?.id) return
    const to = sel + dir
    if (to < 0 || to >= lessons.length) return
    moveLesson.mutate({ id: lesson.id, position: to }, { onSuccess: () => setSel(to), onError: (e) => toast.error(errorMessage(e)) })
  }

  /** Word drawer → this lesson, saved at once. */
  const saveWord = async (w: TopicWord, index: number | null) => {
    if (!lesson) return
    const words = [...lesson.words]
    if (index == null) words.push(w)
    else words[index] = w
    await persistLesson({ ...lesson, words })
    setWord(null)
  }
  const removeWord = async (index: number) => {
    if (!lesson) return
    await persistLesson({ ...lesson, words: lesson.words.filter((_, k) => k !== index) })
    setWord(null)
  }

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/topics')} aria-label="All topics"
            className="flex size-9 items-center justify-center rounded-[10px] border border-line-strong bg-card">
            <ArrowLeft size={16} strokeWidth={2.4} />
          </button>
          <TopicIcon url={draft.cover_url} title={draft.title} color={draft.color} size={44} />
          <div>
            <div className="text-xs font-extrabold tracking-[.06em] text-muted uppercase">Topic {topic.position + 1}</div>
            <h1 className="mt-0.5 text-2xl font-extrabold">{draft.title || 'Untitled'}</h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnDark} disabled={!missing}
            onClick={() => bulk.open({ kind: 'img', scope: draft.title, topicId: id })}>
            <Sparkles size={14} />Generate {missing} missing images
          </button>
          <button type="button" className={btnOutline} disabled={!totalWords}
            onClick={() => bulk.open({ kind: 'tr', scope: `${draft.title} · 23 languages`, words: totalWords, target: { topicId: id } })}>
            <Globe size={14} />Translate topic
          </button>
          <button type="button" className={btnBrand} onClick={save}
            disabled={(!topicDirty && !lessonDirty && !actDirty) || saveTopic.isPending || saveLesson.isPending || actBusy}>
            {actBusy ? 'Saving…' : topicDirty || lessonDirty || actDirty ? 'Save' : 'Saved'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-[18px] gap-y-3.5 rounded-2xl border border-line bg-card px-5 py-[18px]">
        <label className="flex flex-col gap-1.5"><span className={label}>Title · ≤ 60</span>
          <input className={inputCls} value={draft.title} maxLength={60} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Slug</span>
          <input className={`${inputCls} bg-page font-mono text-muted`} value={topic.slug} readOnly /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Category · filter chip in the app</span>
          <input className={inputCls} value={draft.category ?? ''} maxLength={30} onChange={(e) => set({ category: e.target.value || null })} /></label>
        <label className="flex flex-col gap-1.5"><span className={label}>Level · CEFR, not shown in the app yet</span>
          <select className={inputCls} value={draft.level ?? ''} onChange={(e) => set({ level: (e.target.value || null) as TopicLevel | null })}>
            <option value="">Not set</option>
            {TOPIC_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select></label>
        <label className="col-span-full flex flex-col gap-1.5"><span className={label}>Description · ≤ 200</span>
          <input className={inputCls} value={draft.description ?? ''} maxLength={200} onChange={(e) => set({ description: e.target.value || null })} /></label>
        <div className="flex flex-col gap-1.5"><span className={label}>Icon · PNG</span>
          <IconField url={draft.cover_url} title={draft.title} color={draft.color} onChange={(u) => set({ cover_url: u })}
            onAi={() => setAi({ kind: 'topic', title: draft.title })} /></div>
        <div className="flex flex-col gap-1.5"><span className={label}>Card colour</span>
          <div className="flex min-h-14 flex-wrap items-center gap-2">
            {TOPIC_COLORS.map((c) => (
              <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={draft.color === c} onClick={() => set({ color: c })}
                className="size-7 rounded-full" style={{ background: c, border: draft.color === c ? '2px solid #17171A' : '1px solid #E4E4E7' }} />
            ))}
          </div></div>
        <div className="flex flex-col gap-1.5"><span className={label}>Access · set per lesson</span>
          <div className="flex gap-2 text-[13px] font-extrabold">
            <span className="rounded-full bg-green/12 px-2.5 py-1 text-green-text">{freeN} free</span>
            <span className="rounded-full bg-brand/12 px-2.5 py-1 text-brand-deep">{lessons.length - freeN} Premium</span>
          </div>
          <span className="text-xs text-subtle">Change it on each lesson below.</span></div>
        <div className="flex flex-col gap-1.5"><span className={label}>Status</span>
          <div className="self-start">
            <Segmented<TopicStatus> value={draft.status} onChange={(v) => set({ status: v })}
              options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }, { value: 'archived', label: 'Archived' }]} />
          </div></div>
      </div>

      <div className="flex flex-wrap items-start gap-[18px]">
        {/* lessons */}
        <div className="min-w-[260px] flex-[0_1_300px] overflow-hidden rounded-2xl border border-line bg-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
            <span className="text-[15px] font-extrabold">Lessons · {lessons.length}</span>
            <button type="button" className={`${btnOutline} px-2.5 py-1.5`} onClick={addLesson} disabled={saveLesson.isPending}><Plus size={14} />Add</button>
          </div>
          {lessons.map((l, i) => {
            const miss = l.words.filter((w) => !w.image_url).length
            const on = i === sel && actId == null
            return (
              <button key={l.id} type="button" onClick={() => pick(i)}
                className={`flex w-full items-center gap-2.5 px-4 py-3 text-left ${i ? 'border-t border-line' : ''} ${on ? 'bg-brand/6 shadow-[inset_3px_0_0_#F2711C]' : 'hover:bg-hover'}`}>
                <span className="w-4 text-xs font-extrabold text-subtle">{i + 1}</span>
                <TopicIcon url={l.cover_url} title={l.title} color={draft.color} size={28} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-extrabold">{l.title}</span>
                  <span className={`text-xs ${miss ? 'text-brand-deeper' : 'text-muted'}`}>
                    {l.words.length} words · {miss ? `${miss} without image` : 'all images'}
                  </span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${l.is_free ? 'bg-green/12 text-green-text' : 'bg-brand/12 text-brand-deep'}`}>
                  {l.is_free ? 'Free' : 'Premium'}
                </span>
              </button>
            )
          })}
          {!lessons.length && <p className="px-4 py-6 text-center text-sm text-muted">No lessons yet.</p>}

          {/* Useful phrases + Practice (TASK-050) */}
          {([['phrases', 'Useful phrases', sets], ['dialogue', 'Practice · dialogue', dialogues], ['ai', 'Talk with AI', aiTalks]] as const).map(([kind, title, rows]) => (
            <div key={kind}>
              <div className="flex items-center justify-between border-t border-line bg-page/60 px-4 py-2.5">
                <span className="text-xs font-extrabold tracking-[.05em] text-muted uppercase">{title} · {rows.length}</span>
                <button type="button" className={`${btnOutline} px-2.5 py-1`} onClick={() => newActivity(kind)}><Plus size={14} />Add</button>
              </div>
              {rows.map((a, i) => {
                const on = a.id === actId
                const noAudio = !Object.keys(a.audio).length
                const meta = activityMeta(kind, a.content)
                return (
                  <button key={a.id} type="button" onClick={() => openActivity(a)}
                    className={`flex w-full items-center gap-2.5 border-t border-line px-4 py-2.5 text-left ${on ? 'bg-brand/6 shadow-[inset_3px_0_0_#F2711C]' : 'hover:bg-hover'}`}>
                    <span className="w-4 text-xs font-extrabold text-subtle">{i + 1}</span>
                    <span className="flex size-7 items-center justify-center rounded-lg bg-page text-[15px]">{a.emoji ?? KIND_EMOJI[kind]}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-extrabold">{a.title}</span>
                      <span className={`text-xs ${noAudio || a.locales_done < 24 ? 'text-brand-deeper' : 'text-muted'}`}>
                        {meta} · {noAudio ? 'no audio' : `${a.locales_done + 1}/25 languages`}
                      </span>
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${a.is_free ? 'bg-green/12 text-green-text' : 'bg-brand/12 text-brand-deep'}`}>
                      {a.is_free ? 'Free' : 'Premium'}
                    </span>
                  </button>
                )
              })}
              {actId === 'new' && act?.kind === kind && (
                <div className="flex items-center gap-2.5 border-t border-line bg-brand/6 px-4 py-2.5 shadow-[inset_3px_0_0_#F2711C]">
                  <span className="w-4 text-xs font-extrabold text-subtle">{rows.length + 1}</span>
                  <span className="truncate text-sm font-extrabold">{act.title || 'New'}</span>
                  <span className="text-xs text-brand-deeper">not saved</span>
                </div>
              )}
            </div>
          ))}
          <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-subtle">Free or Premium is set per item. New phrase sets 1–3 start free; a new dialogue or AI role-play starts Premium. Premium needs a subscription (the Daily quiz trial does not unlock Topics). A Free AI role-play can be reopened with an ad once the free conversation is used; a Premium one never.</p>
        </div>

        {act && (
          <ActivityEditor
            draft={act}
            onChange={(d) => { setAct(d); setActDirty(true) }}
            problems={actDirty ? actProblems : []}
            localesDone={actRow?.locales_done ?? 0}
            onTranslations={actRow ? () => setTrFor({ id: actRow.id, title: actRow.title }) : undefined}
            onMove={shiftActivity}
            onDelete={removeActivity}
            canUp={!!actRow && actRow.position > 0}
            canDown={!!actRow && actRow.position < countOf(actRow.kind) - 1}
            topicWords={topicWords}
          />
        )}

        {/* words of the lesson */}
        {lesson && !act && (
          <div className="min-w-0 flex-[1_1_560px] overflow-hidden rounded-2xl border border-line bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <IconField compact size={38} url={lesson.cover_url} title={lesson.title} color={draft.color}
                  onChange={(u) => setL({ cover_url: u })} onAi={() => setAi({ kind: 'lesson', title: lesson.title })} />
                <input aria-label="Lesson title" value={lesson.title} maxLength={80} onChange={(e) => setL({ title: e.target.value })}
                  className="h-[38px] w-[240px] max-w-full rounded-[10px] border border-line-strong px-3 text-[15px] font-extrabold" />
                <span className="text-xs whitespace-nowrap text-muted">{lesson.words.length} / 6–10 words</span>
                <Segmented value={lesson.is_free ? 'free' : 'premium'} onChange={(v) => setL({ is_free: v === 'free' })}
                  options={[{ value: 'free', label: 'Free' }, { value: 'premium', label: 'Premium' }]} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`${btnOutline} px-2`} aria-label="Move lesson up" onClick={() => shift(-1)} disabled={!sel}><ChevronUp size={15} /></button>
                <button type="button" className={`${btnOutline} px-2`} aria-label="Move lesson down" onClick={() => shift(1)} disabled={sel >= lessons.length - 1}><ChevronDown size={15} /></button>
                <button type="button" className={btnDark} disabled={!lesson.id || !lesson.words.some((w) => !w.image_url)}
                  onClick={() => lesson.id && bulk.open({ kind: 'img', scope: `${draft.title} · ${lesson.title}`, topicId: id, lessonId: lesson.id })}>
                  <Sparkles size={14} />Images for this lesson
                </button>
                <button type="button" className={btnOutline} onClick={() => setWord({ index: null, word: blankWord() })}><Plus size={14} />Word</button>
                <button type="button" className={`${btnOutline} text-red-text`} aria-label="Delete lesson" onClick={removeLesson}><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="grid grid-cols-[28px_88px_minmax(150px,1.2fr)_minmax(170px,1.4fr)_90px] gap-3 border-b border-line px-4 py-2.5 text-xs font-extrabold tracking-[.03em] text-muted uppercase">
              <span /><span>Image</span><span>Word</span><span>Meaning · example</span><span>Languages</span>
            </div>
            {lesson.words.map((w, k) => (
              <button key={w.id ?? `new-${k}`} type="button" onClick={() => setWord({ index: k, word: structuredClone(w) })}
                className={`grid w-full grid-cols-[28px_88px_minmax(150px,1.2fr)_minmax(170px,1.4fr)_90px] items-center gap-3 px-4 py-2.5 text-left hover:bg-hover ${k ? 'border-t border-line' : ''}`}>
                <span className="text-xs font-extrabold text-subtle">{k + 1}</span>
                <span className={`flex aspect-[16/10] w-[88px] items-center justify-center overflow-hidden rounded-lg text-center text-[11px] leading-tight font-extrabold text-brand-deeper ${w.image_url ? '' : 'border-[1.5px] border-dashed border-brand-light bg-brand-tint-2'}`}>
                  {w.image_url ? <img src={w.image_url} alt="" className="size-full object-cover" /> : 'No image'}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-[15px] font-extrabold">{w.word}</span>
                  <span className="truncate text-xs text-muted">{[w.ipa, w.pos].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-[13px] font-bold">{w.meaning}</span>
                  <span className="truncate text-xs text-muted">{plainExample(w.example)}</span>
                </span>
                <span>
                  <span className={`rounded-full px-2 py-[3px] text-[11px] font-extrabold ${(w.locales_done ?? 0) >= 24 ? 'bg-green/12 text-green-text' : 'bg-page text-muted'}`}>
                    {(w.locales_done ?? 0) + 1} / 25
                  </span>
                </span>
              </button>
            ))}
            {!lesson.words.length && <p className="px-4 py-8 text-center text-sm text-muted">No words yet. Add 6–10 words.</p>}
          </div>
        )}
      </div>

      <IconGeneratorModal target={ai} onClose={() => setAi(null)}
        onUse={(u) => { if (ai?.kind === 'topic') set({ cover_url: u }); else setL({ cover_url: u }); setAi(null); toast.success('Icon set · press Save') }} />
      <BulkModal {...bulk.modal} />
      <ActivityTranslations activity={trFor} topicId={id} onClose={() => setTrFor(null)} />
      <WordDrawer
        open={!!word}
        initial={word?.word ?? null}
        isNew={word?.index == null}
        kicker={`${draft.title} · ${lesson?.title ?? ''}`}
        saving={saveLesson.isPending}
        onClose={() => setWord(null)}
        onSave={(w) => saveWord(w, word?.index ?? null)}
        onRemove={word?.index != null ? () => removeWord(word.index as number) : undefined}
        lessonId={lesson?.id}
      />
    </div>
  )
}
