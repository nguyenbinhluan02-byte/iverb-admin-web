import { Loader2, Sparkles, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Modal, ModalClose, ModalTitle } from '@/components/Modal'
import { Segmented } from '@/components/Segmented'
import { uploadLessonMedia } from '@/services/lessons'
import { defaultIconPrompt, generateIcon, type IconStyle } from '@/services/topics'
import { btnBrand, btnDark, btnOutline } from './buttons'
import { monogram } from './topicsModel'

// Shared pieces of the Topics admin (design Quiz Admin v3 → Topics).

export function TopicIcon({ url, title, color, size }: { url: string | null; title: string; color: string | null; size: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center overflow-hidden font-extrabold text-ink/70"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.26), background: color ?? '#F2F2F3', fontSize: Math.round(size * 0.4) }}
    >
      {url ? (
        <img src={url} alt="" className="object-contain" style={{ width: size * 0.75, height: size * 0.75 }} />
      ) : (
        monogram(title)
      )}
    </span>
  )
}

export function Progress({ value, color = '#F2711C' }: { value: number; color?: string }) {
  return (
    <span className="block h-[5px] overflow-hidden rounded-full bg-page">
      <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </span>
  )
}


const MAX_ICON = 500 * 1024

/** PNG upload (≤ 500 KB) → lesson-media; returns the URL. */
function usePngUpload(onUrl: (url: string) => void) {
  const [busy, setBusy] = useState(false)
  const upload = async (file: File | undefined) => {
    if (!file) return
    if (file.type !== 'image/png') return toast.error('Only PNG files are allowed.')
    if (file.size > MAX_ICON) return toast.error('This PNG is larger than 500 KB.')
    setBusy(true)
    try {
      onUrl((await uploadLessonMedia(file)).url)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return { busy, upload }
}

/** Topic / lesson icon: Upload PNG · Generate with AI · Remove. */
export function IconField({
  url,
  title,
  color,
  size = 56,
  onChange,
  onAi,
  compact,
}: {
  url: string | null
  title: string
  color: string | null
  size?: number
  onChange: (url: string | null) => void
  onAi: () => void
  compact?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const { busy, upload } = usePngUpload((u) => {
    onChange(u)
    toast.success('Icon uploaded')
  })
  return (
    <div className="flex items-center gap-3">
      <span className="relative">
        <TopicIcon url={url} title={title} color={color} size={size} />
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center rounded-[14px] bg-white/80">
            <Loader2 size={18} className="animate-spin text-brand" />
          </span>
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <input ref={input} type="file" accept="image/png" className="hidden" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
          <button type="button" className={btnOutline} onClick={() => input.current?.click()} disabled={busy} aria-label={compact ? 'Upload icon (PNG)' : undefined}>
            <Upload size={14} strokeWidth={2.2} />
            {compact ? 'PNG' : url ? 'Replace PNG' : 'Upload PNG'}
          </button>
          <button type="button" className={btnDark} onClick={onAi}>
            <Sparkles size={14} strokeWidth={2.2} />
            {compact ? 'AI' : 'Generate with AI'}
          </button>
          {url && (
            <button type="button" onClick={() => onChange(null)} className="rounded-[9px] px-2.5 py-[7px] text-[13px] font-bold text-red-text" aria-label="Remove icon">
              {compact ? <X size={14} /> : 'Remove'}
            </button>
          )}
        </div>
        {!compact && <span className="text-[11px] text-subtle">Transparent PNG · 256×256 px · max 500 KB</span>}
      </div>
    </div>
  )
}

const STYLES: { value: IconStyle; label: string }[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'soft', label: 'Soft 3D' },
  { value: 'outline', label: 'Outline' },
]

/** Prompt + style → 4 options → pick → use (design "Generate icon with AI"). */
export function IconGeneratorModal({
  target,
  onClose,
  onUse,
}: {
  target: { kind: 'topic' | 'lesson'; title: string } | null
  onClose: () => void
  onUse: (url: string) => void
}) {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState<IconStyle>('flat')
  const [busy, setBusy] = useState(false)
  const [urls, setUrls] = useState<string[]>([])
  const [picked, setPicked] = useState<string | null>(null)
  const [forTitle, setForTitle] = useState<string | null>(null)
  if (target && forTitle !== target.kind + target.title) {
    setForTitle(target.kind + target.title)
    setPrompt(defaultIconPrompt(target.title))
    setUrls([])
    setPicked(null)
  }
  const run = async () => {
    if (!target || !prompt.trim()) return
    setBusy(true)
    setPicked(null)
    try {
      const out = await generateIcon({ title: target.title, prompt: prompt.trim(), style })
      setUrls(out)
      setPicked(out[0] ?? null)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal open={!!target} onClose={onClose} maxWidth={520}>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand-deeper">
          <Sparkles size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <ModalTitle className="text-[16px] font-extrabold">Generate {target?.kind} icon</ModalTitle>
          <div className="truncate text-[13px] text-muted">{target?.title}</div>
        </div>
        <ModalClose />
      </div>
      <div className="flex flex-col gap-4 px-5 py-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Prompt</span>
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} maxLength={500}
            className="w-full resize-y rounded-[10px] border border-line-strong px-3 py-2 text-[13px] leading-snug" />
        </label>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-muted">Style</span>
          <div className="self-start"><Segmented value={style} options={STYLES} onChange={setStyle} /></div>
        </div>
        {busy ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="grid w-full grid-cols-4 gap-2.5">
              {[0, 1, 2, 3].map((i) => <span key={i} className="aspect-square animate-pulse rounded-[12px] bg-page" />)}
            </div>
            <span className="text-[13px] font-bold text-muted">Generating 4 options… about 20 s</span>
          </div>
        ) : urls.length ? (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted">Pick one</span>
            <div className="grid grid-cols-4 gap-2.5">
              {urls.map((u, i) => (
                <button key={u} type="button" onClick={() => setPicked(u)} aria-pressed={picked === u} aria-label={`Option ${i + 1}`}
                  className={`flex aspect-square items-center justify-center rounded-[12px] border-2 bg-[repeating-conic-gradient(#F2F2F3_0_25%,#fff_0_50%)] bg-[length:16px_16px] ${picked === u ? 'border-brand' : 'border-line'}`}>
                  <img src={u} alt="" className="size-[80%] object-contain" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-[12px] bg-page px-3.5 py-3 text-[13px] text-muted">
            Edit the prompt if you like, pick a style, then press <b>Generate</b>. You'll get 4 options to choose from.
          </div>
        )}
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3.5">
        <span className="mr-auto text-[11px] text-subtle">PNG · transparent · ≈ $0.24 for 4</span>
        <button type="button" className={btnOutline} onClick={run} disabled={busy || !prompt.trim()}>
          <Sparkles size={14} />{urls.length ? 'Regenerate' : 'Generate'}
        </button>
        <button type="button" className={btnBrand} disabled={!picked || busy} onClick={() => picked && onUse(picked)}>
          Use this icon
        </button>
      </div>
    </Modal>
  )
}

export type BulkJob =
  | { kind: 'img'; scope: string; topicId: number | null; lessonId?: number }
  | { kind: 'tr'; scope: string; target: { topicId: number } | { lessonId: number } | { all: { id: number; words: number }[] }; words: number }

/** Confirm (count + cost) → progress. `run` reports progress through `onStep`. */
export function BulkModal({
  job,
  count,
  running,
  done,
  failed,
  onRun,
  onClose,
}: {
  job: BulkJob | null
  count: number | null
  running: boolean
  done: number
  failed: number
  onRun: () => void
  onClose: () => void
}) {
  const img = job?.kind === 'img'
  const n = count ?? 0
  const finished = running === false && done > 0
  return (
    <Modal open={!!job} onClose={onClose} maxWidth={480}>
      <div className="flex items-center gap-3 px-5 pt-5">
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand-tint text-brand-deeper"><Sparkles size={16} /></span>
        <div className="min-w-0 flex-1">
          <ModalTitle className="text-[17px] font-extrabold">{img ? 'Generate images with AI' : 'Translate with AI'}</ModalTitle>
          <div className="truncate text-[13px] text-muted">{job?.scope}</div>
        </div>
        <ModalClose />
      </div>
      <div className="flex flex-col gap-3.5 px-5 py-4">
        {!running && !finished ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[12px] bg-page p-3">
                <div className="text-xs font-bold text-muted">{img ? 'Words without an image' : 'Words'}</div>
                <div className="text-[20px] font-extrabold">{count == null ? '…' : n}</div>
              </div>
              <div className="rounded-[12px] bg-page p-3">
                <div className="text-xs font-bold text-muted">Estimated</div>
                <div className="text-[20px] font-extrabold">≈ ${(img ? n * 0.06 : Math.max(0.1, n * 0.0015)).toFixed(2)}</div>
              </div>
            </div>
            <span className="text-[13px] text-muted">
              {img
                ? 'One flat illustration per word (no text), from the word, its part of speech and example 1. Existing images are kept. About 15 s per image, 4 at a time.'
                : 'Meaning + both examples into the 23 other app languages. Reviewed translations are kept unless the English changed.'}
            </span>
          </>
        ) : (
          <>
            <div className="flex justify-between text-[13px] font-extrabold">
              <span>{done} / {n} {img ? 'images' : 'words'}{failed ? ` · ${failed} failed` : ''}</span>
              <span className="text-muted">{finished ? 'Done' : 'Working…'}</span>
            </div>
            <Progress value={n ? (done / n) * 100 : 100} />
            {!finished && <span className="text-xs text-muted">Keep this tab open. Words update as they finish.</span>}
          </>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5">
        {!running && !finished ? (
          <>
            <button type="button" className={btnOutline} onClick={onClose}>Cancel</button>
            <button type="button" className={btnBrand} onClick={onRun} disabled={!n}>
              {img ? `Generate ${n} images` : `Translate ${n} words`}
            </button>
          </>
        ) : (
          <button type="button" className={btnOutline} onClick={onClose} disabled={running}>{running ? 'Working…' : 'Close'}</button>
        )}
      </div>
    </Modal>
  )
}
