import { Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { AVATAR_IMAGE, generateAvatar, saveAvatarFrom } from '@/services/topics'
import { ImageDrop } from '../week-editor/ImageDrop'
import { btnDark, btnOutline } from './buttons'

// TASK-056 (BE TASK-094): avatar of the other person in a dialogue / Talk with AI
// role-play, shown instead of the emoji. Upload, or make 2 options with AI (flat
// style like the word images) and pick one. Saved as a 384×384 WebP.

const inputCls = 'w-full rounded-[10px] border border-line-strong bg-card px-3 py-2 text-sm text-ink'

export function AvatarField({
  url,
  onChange,
  name,
  role,
}: {
  url: string | null
  onChange: (url: string | null) => void
  /** Character name / label (required to generate). */
  name: string
  role?: string
}) {
  const [hint, setHint] = useState('')
  const [options, setOptions] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [picking, setPicking] = useState<string | null>(null)

  const generate = async () => {
    if (!name.trim()) return toast.error('Type the character’s name first.')
    setBusy(true)
    try {
      setOptions(await generateAvatar({ name: name.trim(), role: role?.trim() || undefined, hint: hint.trim() || undefined }))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const pick = async (option: string) => {
    setPicking(option)
    try {
      onChange(await saveAvatarFrom(option))
      setOptions([])
      toast.success('Avatar set · press Save')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setPicking(null)
    }
  }

  return (
    <div className="flex items-start gap-4">
      <ImageDrop url={url} onChange={onChange} placeholder="Avatar" round compress={AVATAR_IMAGE}
        className="size-[88px] shrink-0" minSize={{ width: 256, height: 256 }} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="text-xs font-bold text-muted">Avatar · optional, shown instead of the emoji</span>
        <div className="flex gap-2">
          <input className={inputCls} value={hint} maxLength={300} placeholder="Look (optional), e.g. young woman, short curly hair, green apron"
            aria-label="Avatar look" onChange={(e) => setHint(e.target.value)} />
          <button type="button" className={btnDark} onClick={generate} disabled={busy}>
            <Sparkles size={14} />{busy ? 'Generating…' : 'Generate with AI'}
          </button>
        </div>
        {options.length > 0 && (
          <div className="flex items-center gap-3">
            {options.map((o, i) => (
              <button key={o} type="button" onClick={() => pick(o)} disabled={!!picking}
                aria-label={`Use avatar option ${i + 1}`}
                className="relative size-[72px] overflow-hidden rounded-full border-2 border-line-strong hover:border-brand disabled:opacity-60">
                <img src={o} alt="" className="size-full object-cover" />
                {picking === o && <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white"><Loader2 size={18} className="animate-spin" /></span>}
              </button>
            ))}
            <button type="button" className={btnOutline} onClick={() => setOptions([])}>Cancel</button>
          </div>
        )}
        <span className="text-xs text-subtle">Flat illustration, no text. 2 options ≈ $0.08. Pick one to use it.</span>
      </div>
    </div>
  )
}
