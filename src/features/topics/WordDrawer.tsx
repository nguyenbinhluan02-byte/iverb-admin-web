import { Dialog } from 'radix-ui'
import { Globe, Loader2, Play, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/errors'
import type { PartOfSpeech } from '@/services/lessons'
import {
  ensureAudio,
  generateTopicWordImage,
  LOCALES,
  translateTopic,
  useSaveWordTranslation,
  useWordTranslations,
  type TopicWord,
} from '@/services/topics'
import { ImageDrop } from '../week-editor/ImageDrop'
import { btnBrand, btnDark, btnOutline } from './buttons'
import { wordErrors } from './topicsModel'

// Word drawer (design Quiz Admin v3 → Topics → word): image (AI / upload),
// word fields, pronunciation, translations per language.

const inputCls = 'w-full rounded-[10px] border bg-card px-3 py-2.5 text-sm text-ink'
const label = 'text-xs font-bold text-muted'
const POS: PartOfSpeech[] = ['noun', 'verb', 'adjective', 'adverb', 'phrase']

export function WordDrawer({
  open,
  initial,
  isNew,
  kicker,
  saving,
  lessonId,
  onClose,
  onSave,
  onRemove,
}: {
  open: boolean
  initial: TopicWord | null
  isNew: boolean
  kicker: string
  saving: boolean
  lessonId: number | undefined
  onClose: () => void
  onSave: (w: TopicWord) => Promise<void>
  onRemove?: () => Promise<void>
}) {
  const [w, setW] = useState<TopicWord | null>(initial)
  const [hint, setHint] = useState('')
  const [genBusy, setGenBusy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [tried, setTried] = useState(false)
  const [coll, setColl] = useState('')
  useEffect(() => {
    setW(initial ? structuredClone(initial) : null)
    setHint('')
    setTried(false)
    setColl('')
  }, [initial])

  if (!w) return null
  const set = (p: Partial<TopicWord>) => setW((x) => (x ? { ...x, ...p } : x))
  const errs = wordErrors(w)
  const err = (k: keyof typeof errs) => (tried ? errs[k] : undefined)
  const bd = (k: keyof typeof errs) => (err(k) ? 'border-red' : 'border-line-strong')

  const genImage = async () => {
    if (!w.word.trim()) return toast.error('Type the word first.')
    setGenBusy(true)
    try {
      set({ image_url: await generateTopicWordImage(w, hint.trim()) })
      toast.success('Image ready · press Save word')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setGenBusy(false)
    }
  }

  const save = async () => {
    setTried(true)
    if (Object.keys(errs).length) return toast.error('Fix the highlighted fields.')
    setBusy(true)
    try {
      await onSave(await ensureAudio(w))
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const play = () => {
    if (w.audio_url) new Audio(w.audio_url).play().catch(() => toast.error('Could not play the audio.'))
  }

  const addColl = () => {
    const c = coll.trim()
    if (!c) return
    set({ collocations: [...w.collocations, c] })
    setColl('')
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35" />
        <Dialog.Content aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex w-[560px] max-w-full flex-col bg-[#F7F7F8] shadow-[-20px_0_50px_rgba(0,0,0,.15)] outline-none">
          <div className="flex items-center justify-between border-b border-line bg-card px-[22px] py-[18px]">
            <div className="min-w-0">
              <div className="truncate text-xs font-extrabold tracking-[.06em] text-muted uppercase">{kicker}</div>
              <Dialog.Title className="text-xl font-extrabold">{isNew ? 'New word' : w.word || 'Word'}</Dialog.Title>
            </div>
            <Dialog.Close aria-label="Close" className="flex size-9 items-center justify-center rounded-[10px] border border-line-strong bg-card">
              <X size={18} strokeWidth={2.4} />
            </Dialog.Close>
          </div>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-[22px] py-[18px]">
            {/* image */}
            <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold">Image</span>
                <span className="text-xs text-muted">16:10 · flashcard and “listen &amp; fill”</span>
              </div>
              <div className="flex flex-wrap items-start gap-3.5">
                <div className="relative">
                  <ImageDrop url={w.image_url} onChange={(u) => set({ image_url: u })} placeholder="Drop or click" className="aspect-[16/10] w-[220px]" minSize={{ width: 800, height: 500 }} />
                  {genBusy && (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[10px] bg-white/85 text-[13px] font-extrabold text-brand-deeper">
                      <Loader2 className="animate-spin" />Generating… ~15 s
                    </span>
                  )}
                </div>
                <div className="flex min-w-[200px] flex-1 flex-col gap-2">
                  <label className="flex flex-col gap-1.5"><span className={label}>Direction for the AI · optional</span>
                    <input className={`${inputCls} border-line-strong`} value={hint} maxLength={300} onChange={(e) => setHint(e.target.value)}
                      placeholder="e.g. show a family eating at a table" /></label>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btnDark} onClick={genImage} disabled={genBusy}>
                      <Sparkles size={14} />{genBusy ? 'Generating…' : w.image_url ? 'Regenerate' : 'Generate with AI'}
                    </button>
                    {w.image_url && <button type="button" className={`${btnOutline} text-red-text`} onClick={() => set({ image_url: null })}>Remove</button>}
                  </div>
                  <span className="text-xs text-subtle">Flat illustration, no text. ≈ $0.06 per image.</span>
                </div>
              </div>
            </section>

            {/* word */}
            <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
              <span className="text-sm font-extrabold">Word</span>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5"><span className={label}>Word</span>
                  <input className={`${inputCls} ${bd('word')} font-extrabold`} value={w.word} maxLength={80} onChange={(e) => set({ word: e.target.value })} />
                  {err('word') && <span className="text-xs font-bold text-red-text">{err('word')}</span>}</label>
                <label className="flex flex-col gap-1.5"><span className={label}>IPA · British</span>
                  <input className={`${inputCls} border-line-strong`} value={w.ipa ?? ''} maxLength={80} placeholder="/ˈbrek.fəst/" onChange={(e) => set({ ipa: e.target.value || null })} /></label>
              </div>
              <div className="flex flex-col gap-1.5"><span className={label}>Part of speech</span>
                <div className="flex flex-wrap gap-1.5">
                  {POS.map((p) => (
                    <button key={p} type="button" onClick={() => set({ pos: p })} aria-pressed={w.pos === p}
                      className="rounded-full border px-[11px] py-1.5 text-[13px] font-bold"
                      style={{ borderColor: w.pos === p ? '#F2711C' : '#E4E4E7', background: w.pos === p ? 'rgba(242,113,28,0.1)' : '#fff', color: w.pos === p ? '#C25A14' : '#17171A' }}>
                      {p}
                    </button>
                  ))}
                </div></div>
              <Field label="Meaning (English) · translated" value={w.meaning} max={200} error={err('meaning')} onChange={(v) => set({ meaning: v })} />
              <Field label="Definition (English) · not translated" value={w.definition ?? ''} max={200} onChange={(v) => set({ definition: v || null })} />
              <Field label="Example 1 · the word in *stars*" value={w.example} max={400} error={err('example')} onChange={(v) => set({ example: v })} />
              <Field label="Example 2 · the word in *stars*" value={w.example2 ?? ''} max={400} error={err('example2')} onChange={(v) => set({ example2: v || null })} />
              <div className="flex flex-col gap-1.5"><span className={label}>Goes with · 1–4 phrases</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {w.collocations.map((c, i) => (
                    <span key={`${c}-${i}`} className="inline-flex items-center gap-1 rounded-lg bg-page px-2.5 py-1 text-[13px] font-bold">
                      {c}
                      <button type="button" aria-label={`Remove ${c}`} onClick={() => set({ collocations: w.collocations.filter((_, k) => k !== i) })}><X size={12} /></button>
                    </span>
                  ))}
                  {w.collocations.length < 4 && (
                    <input value={coll} maxLength={40} onChange={(e) => setColl(e.target.value)} placeholder="+ add"
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addColl() } }} onBlur={addColl}
                      className="w-[120px] rounded-lg border border-dashed border-disabled px-2.5 py-1 text-[13px]" />
                  )}
                </div>
                {err('collocations') && <span className="text-xs font-bold text-red-text">{err('collocations')}</span>}</div>
              <div className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5">
                <span className={`${label} flex-1`}>Pronunciation · generated from the word on save</span>
                <span className={`rounded-full px-2 py-[3px] text-[11px] font-extrabold ${w.audio_url && w.audio_meta?.tts_text === w.word.trim() ? 'bg-green/12 text-green-text' : 'bg-page text-muted'}`}>
                  {w.audio_url && w.audio_meta?.tts_text === w.word.trim() ? 'Ready' : 'Generates on save'}
                </span>
                <span className="text-[13px] font-bold">UK · female</span>
                <button type="button" className={`${btnDark} px-3 py-[7px]`} onClick={play} disabled={!w.audio_url}><Play size={11} fill="currentColor" />Play</button>
              </div>
            </section>

            {w.id ? <Translations wordId={w.id} lessonId={lessonId} /> : (
              <section className="rounded-2xl border border-line bg-card p-4 text-[13px] text-muted">Save the word first, then translate it.</section>
            )}
          </div>

          <div className="flex justify-between gap-2 border-t border-line bg-card px-[22px] py-3.5">
            {onRemove ? (
              <button type="button" className={`${btnOutline} text-red-text`}
                onClick={() => window.confirm(`Remove "${w.word}" from this lesson?`) && onRemove()}>Remove from lesson</button>
            ) : <span />}
            <div className="flex gap-2">
              <button type="button" className={btnOutline} onClick={onClose}>Cancel</button>
              <button type="button" className={btnBrand} onClick={save} disabled={busy || saving}>{busy || saving ? 'Saving…' : 'Save word'}</button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({ label: l, value, max, error, onChange }: { label: string; value: string; max: number; error?: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5"><span className={label}>{l}</span>
      <input className={`${inputCls} ${error ? 'border-red' : 'border-line-strong'}`} value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      {error && <span className="text-xs font-bold text-red-text">{error}</span>}</label>
  )
}

function Translations({ wordId, lessonId }: { wordId: number; lessonId: number | undefined }) {
  const { data, refetch, isPending } = useWordTranslations(wordId)
  const saveTr = useSaveWordTranslation(wordId)
  const [locale, setLocale] = useState('vi')
  const [form, setForm] = useState({ meaning: '', example: '', example2: '' })
  const [translating, setTranslating] = useState(false)
  const loaded = useRef<string | null>(null)
  const row = data?.find((t) => t.locale === locale)
  useEffect(() => {
    const key = `${locale}:${row?.meaning}:${row?.example}:${row?.example2}`
    if (loaded.current === key) return
    loaded.current = key
    setForm({ meaning: row?.meaning ?? '', example: row?.example ?? '', example2: row?.example2 ?? '' })
  }, [locale, row])

  const translate = async () => {
    if (!lessonId) return
    setTranslating(true)
    try {
      const r = await translateTopic({ lessonId })
      toast.success(r.errors.length ? `Translated · ${r.errors.length} errors` : 'Translated this lesson into 23 languages')
      refetch()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setTranslating(false)
    }
  }

  const name = LOCALES.find((x) => x[0] === locale)?.[1] ?? locale
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-extrabold">Translations · meaning + 2 examples</span>
        <button type="button" className={`${btnOutline} px-2.5 py-1.5`} onClick={translate} disabled={translating || !lessonId}>
          {translating ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}Translate this lesson
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {LOCALES.map(([code]) => {
          const t = data?.find((x) => x.locale === code)
          const on = code === locale
          const st = on ? 'border-ink bg-ink text-white' : t?.fresh ? 'border-green/40 bg-green/8 text-green-text' : t?.meaning ? 'border-brand-light bg-brand-tint text-brand-deeper' : 'border-line-strong bg-card text-subtle'
          return (
            <button key={code} type="button" onClick={() => setLocale(code)} aria-pressed={on}
              title={t?.fresh ? 'Translated' : t?.meaning ? 'Outdated: the English changed' : 'Not translated'}
              className={`rounded-lg border px-2 py-1 text-xs font-extrabold ${st}`}>{code}</button>
          )
        })}
      </div>
      {isPending ? <Loader2 className="animate-spin text-brand" /> : (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-extrabold">{name}</span>
            {row?.status && (
              <span className={`rounded-full px-2 py-[3px] text-[11px] font-extrabold ${row.status === 'reviewed' && row.fresh ? 'bg-green/12 text-green-text' : 'bg-brand-tint text-brand-deeper'}`}>
                {!row.fresh ? 'Outdated' : row.status === 'reviewed' ? 'Reviewed' : 'Machine'}
              </span>
            )}
          </div>
          <Field label="Meaning" value={form.meaning} max={200} onChange={(v) => setForm((f) => ({ ...f, meaning: v }))} />
          <Field label="Example 1" value={form.example} max={600} onChange={(v) => setForm((f) => ({ ...f, example: v }))} />
          <Field label="Example 2" value={form.example2} max={600} onChange={(v) => setForm((f) => ({ ...f, example2: v }))} />
          <button type="button" className={`${btnOutline} self-start`} disabled={!form.meaning.trim() || saveTr.isPending}
            onClick={() => saveTr.mutate({ locale, meaning: form.meaning.trim(), example: form.example.trim() || null, example2: form.example2.trim() || null },
              { onSuccess: () => toast.success(`${name} saved · reviewed`), onError: (e) => toast.error(errorMessage(e)) })}>
            ✓ Save as reviewed
          </button>
        </div>
      )}
    </section>
  )
}
