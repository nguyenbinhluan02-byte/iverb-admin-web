import { ChevronDown, ChevronUp, Globe, Loader2, Plus, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Modal, ModalClose, ModalTitle } from '@/components/Modal'
import { PageHeader } from '@/components/PageHeader'
import { errorMessage } from '@/lib/errors'
import { useMoveTopic, useSaveTopic, useTopics, type TopicRow } from '@/services/topics'
import { btnBrand, btnDark, btnOutline } from './buttons'
import { BulkModal, Progress, TopicIcon } from './parts'
import { accessSummary, pct, TOPIC_COLORS, topicStats } from './topicsModel'
import { useBulk } from './useBulk'

// Topics list (design Quiz Admin v3 → Topics).

const COLS = 'grid grid-cols-[44px_minmax(220px,2fr)_120px_70px_70px_minmax(120px,1fr)_minmax(120px,1fr)_110px] items-center gap-3 min-w-[920px]'

const TONE = { green: 'text-green-text', brand: 'text-brand-deep', ink: 'text-ink', muted: 'text-muted' }

export function TopicsPage() {
  const navigate = useNavigate()
  const { data: rows, isPending, error } = useTopics()
  const move = useMoveTopic()
  const bulk = useBulk()
  const [creating, setCreating] = useState(false)

  if (isPending) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-brand" /></div>
  }
  if (error) return <p className="text-red-text">{errorMessage(error)}</p>

  const s = topicStats(rows)
  const stats = [
    { label: 'Topics', value: s.topics, sub: `${s.published} published`, pct: 100, color: '#17171A' },
    { label: 'Lessons', value: s.lessons, sub: `${s.freeLessons} free · ${s.lessons - s.freeLessons} Premium`, pct: 100, color: '#17171A' },
    { label: 'Words', value: s.words, sub: 'audio TTS uk-f', pct: 100, color: '#1FA971' },
    { label: 'Images', value: `${s.images} / ${s.words}`, sub: `${s.missingImages} missing · ≈ $${(s.missingImages * 0.06).toFixed(0)}`, pct: pct(s.images, s.words), color: '#F2711C' },
    { label: 'Translations', value: `${s.translatedPct}%`, sub: `${s.topicsToTranslate} topics need more languages`, pct: s.translatedPct, color: '#1FA971' },
  ]

  const reorder = (t: TopicRow, i: number, dir: -1 | 1) => {
    const to = i + dir
    if (to < 0 || to >= rows.length) return
    move.mutate({ id: t.id, position: to }, { onSuccess: () => toast.success('Order saved'), onError: (e) => toast.error(errorMessage(e)) })
  }

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-5">
      <PageHeader
        kicker="App · Topics tab"
        title="Topics"
        actions={
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnDark} onClick={() => bulk.open({ kind: 'img', scope: 'All topics', topicId: null })}>
              <Sparkles size={14} />Generate missing images
            </button>
            <button type="button" className={btnOutline}
              onClick={() => bulk.open({ kind: 'tr', scope: 'All topics · 23 languages', words: s.words, target: { all: rows.map((t) => ({ id: t.id, words: t.words })) } })}>
              <Globe size={14} />Translate all
            </button>
            <button type="button" className={btnBrand} onClick={() => setCreating(true)}><Plus size={14} strokeWidth={2.6} />New topic</button>
          </div>
        }
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
        {stats.map((st) => (
          <div key={st.label} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-card px-4 py-3.5">
            <span className="text-xs font-bold text-muted">{st.label}</span>
            <span className="text-[22px] font-extrabold tracking-[-0.01em]">{st.value}</span>
            <Progress value={st.pct} color={st.color} />
            <span className="text-xs text-muted">{st.sub}</span>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <div className={`${COLS} border-b border-line px-4 py-3 text-xs font-extrabold tracking-[.03em] text-muted uppercase`}>
          <span>#</span><span>Topic</span><span>Access</span><span>Lessons</span><span>Words</span><span>Images</span><span>Translations</span><span>Status</span>
        </div>
        {rows.map((t, i) => {
          const acc = accessSummary(t)
          return (
            <div key={t.id} role="button" tabIndex={0} onClick={() => navigate(`/topics/${t.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/topics/${t.id}`)}
              className={`${COLS} cursor-pointer px-4 py-3 hover:bg-hover ${i ? 'border-t border-line' : ''}`}>
              <span className="flex flex-col">
                <button type="button" aria-label={`Move ${t.title} up`} disabled={!i || move.isPending}
                  onClick={(e) => { e.stopPropagation(); reorder(t, i, -1) }} className="text-muted disabled:text-disabled">
                  <ChevronUp size={15} strokeWidth={2.4} />
                </button>
                <button type="button" aria-label={`Move ${t.title} down`} disabled={i === rows.length - 1 || move.isPending}
                  onClick={(e) => { e.stopPropagation(); reorder(t, i, 1) }} className="text-muted disabled:text-disabled">
                  <ChevronDown size={15} strokeWidth={2.4} />
                </button>
              </span>
              <span className="flex min-w-0 items-center gap-3">
                <TopicIcon url={t.cover_url} title={t.title} color={t.color} size={40} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-extrabold">{t.title}</span>
                  <span className="truncate text-xs text-muted">{t.level ? `${t.level} · ` : ''}{t.category ?? 'No category'} · {t.slug}</span>
                </span>
              </span>
              <span className="flex flex-col">
                <span className={`text-[13px] font-extrabold ${TONE[acc.tone]}`}>{acc.main}</span>
                <span className="text-xs text-muted">{acc.sub}</span>
              </span>
              <span className="text-sm font-bold">{t.lessons}</span>
              <span className="text-sm font-bold">{t.words}</span>
              <span className="flex flex-col gap-1">
                <span className={`text-xs font-bold ${t.images < t.words ? 'text-brand-deeper' : 'text-green-text'}`}>{t.images} / {t.words}</span>
                <Progress value={pct(t.images, t.words)} />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-xs font-bold text-muted">{t.locales_done + 1} / 25 languages</span>
                <Progress value={pct(t.locales_done + 1, 25)} color="#1FA971" />
              </span>
              <span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${t.status === 'published' ? 'bg-green/12 text-green-text' : 'bg-page text-muted'}`}>
                  {t.status === 'published' ? 'Published' : t.status === 'draft' ? 'Draft' : 'Archived'}
                </span>
              </span>
            </div>
          )
        })}
      </div>
      <span className="text-xs text-subtle">
        Order here = order in the app. Access is set per lesson: free lessons open for everyone, guests included; Premium lessons need Premium or the trial.
      </span>

      <BulkModal {...bulk.modal} />
      <NewTopicModal open={creating} onClose={() => setCreating(false)} onCreated={(id) => navigate(`/topics/${id}`)} />
    </div>
  )
}

function NewTopicModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: number) => void }) {
  const save = useSaveTopic()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Everyday')
  const create = () =>
    save.mutate(
      { title: title.trim(), category: category.trim() || null, color: TOPIC_COLORS[0], status: 'draft' },
      {
        onSuccess: (t) => {
          toast.success('Topic created · add lessons, then publish it')
          setTitle('')
          onClose()
          onCreated(t.id)
        },
        onError: (e) => toast.error(errorMessage(e)),
      },
    )
  return (
    <Modal open={open} onClose={onClose} maxWidth={440}>
      <div className="flex items-center justify-between px-5 pt-5">
        <ModalTitle className="text-[17px] font-extrabold">New topic</ModalTitle>
        <ModalClose />
      </div>
      <div className="flex flex-col gap-3 px-5 py-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Title · ≤ 60</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} autoFocus
            className="rounded-[10px] border border-line-strong px-3 py-2.5 text-sm" placeholder="e.g. Sports & Games" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Category · filter chip in the app</span>
          <input value={category} onChange={(e) => setCategory(e.target.value)} maxLength={30}
            className="rounded-[10px] border border-line-strong px-3 py-2.5 text-sm" />
        </label>
        <span className="text-xs text-subtle">Starts as a draft: users see it once you publish it.</span>
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5">
        <button type="button" className={btnOutline} onClick={onClose}>Cancel</button>
        <button type="button" className={btnBrand} onClick={create} disabled={!title.trim() || save.isPending}>Create topic</button>
      </div>
    </Modal>
  )
}
