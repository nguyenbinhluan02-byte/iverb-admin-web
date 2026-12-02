import { Dialog } from 'radix-ui'
import { Loader2, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/errors'
import { LOCALES } from '@/services/topics'
import { translateActivity, useActivityTranslations, useSaveActivityTranslation } from '@/services/topicActivities'
import { btnBrand, btnOutline } from './buttons'

// Translations of a phrase set / dialogue / AI role-play (design "Admin Topic Practice" ③):
// 24 languages on the left, every English string → its translation on the right.

export function ActivityTranslations({
  activity,
  topicId,
  onClose,
}: {
  activity: { id: number; title: string } | null
  topicId: number
  onClose: () => void
}) {
  const { data, isPending, refetch } = useActivityTranslations(activity?.id)
  const save = useSaveActivityTranslation(activity?.id ?? 0, topicId)
  const [locale, setLocale] = useState('vi')
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  useEffect(() => setEdits({}), [locale, activity?.id])

  const row = data?.locales.find((l) => l.locale === locale)
  const done = data?.locales.filter((l) => l.fresh).length ?? 0
  const name = LOCALES.find(([c]) => c === locale)?.[1] ?? locale
  const count = (l: { strings: Record<string, string> }) => (data?.strings ?? []).filter((s) => l.strings[s]?.trim()).length

  const machine = async () => {
    if (!activity) return
    setBusy(true)
    try {
      const r = await translateActivity(activity.id)
      await refetch()
      if (r.errors.length) toast.warning(`Translated · ${r.errors.length} language(s) failed: ${r.errors.map((e) => e.locale).join(', ')}`)
      else toast.success('Translated')
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const store = () => {
    if (!Object.keys(edits).length) return
    const bad = Object.entries(edits).find(([k, v]) => k.includes('___') && v.trim() && !v.includes('___'))
    if (bad) return toast.error(`Keep ___ in the translation of “${bad[0]}”.`)
    save.mutate({ locale, strings: edits }, {
      onSuccess: () => { setEdits({}); toast.success(`${name} saved`) },
      onError: (e) => toast.error(errorMessage(e)),
    })
  }

  return (
    <Dialog.Root open={!!activity} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/35" />
        <Dialog.Content aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex w-[980px] max-w-full flex-col bg-[#F7F7F8] shadow-[-20px_0_50px_rgba(0,0,0,.15)] outline-none">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-card px-[22px] py-[18px]">
            <div className="min-w-0">
              <div className="text-xs font-extrabold tracking-[.06em] text-muted uppercase">Translations · {done}/24 languages done</div>
              <Dialog.Title className="truncate text-xl font-extrabold">{activity?.title}</Dialog.Title>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className={btnOutline} onClick={machine} disabled={busy}>
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}Translate missing with AI
              </button>
              <Dialog.Close aria-label="Close" className="flex size-9 items-center justify-center rounded-[10px] border border-line-strong bg-card">
                <X size={18} strokeWidth={2.4} />
              </Dialog.Close>
            </div>
          </div>
          {isPending || !data ? (
            <div className="flex flex-1 items-center justify-center"><Loader2 className="animate-spin text-brand" /></div>
          ) : (
            <div className="flex min-h-0 flex-1 gap-4 p-4">
              <div className="w-[240px] flex-none overflow-y-auto rounded-2xl border border-line bg-card">
                {LOCALES.map(([code, label]) => {
                  const l = data.locales.find((x) => x.locale === code)
                  const n = l ? count(l) : 0
                  const on = code === locale
                  return (
                    <button key={code} type="button" onClick={() => setLocale(code)}
                      className={`flex w-full items-center gap-2.5 border-t border-line px-3.5 py-2.5 text-left first:border-t-0 ${on ? 'bg-brand/6 shadow-[inset_3px_0_0_#F2711C]' : 'hover:bg-hover'}`}>
                      <span className="w-6 text-xs font-extrabold text-subtle">{code}</span>
                      <span className="flex-1 text-sm font-bold">{label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                        l?.fresh ? (l.status === 'reviewed' ? 'bg-green/12 text-green-text' : 'bg-blue-50 text-blue-700') : 'bg-brand/12 text-brand-deep'}`}>
                        {n}/{data.strings.length}{l?.fresh && l.status === 'machine' ? ' · AI' : ''}
                      </span>
                    </button>
                  )
                })}
              </div>
              <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-card">
                <div className="grid grid-cols-2 gap-3 border-b border-line px-4 py-2.5 text-xs font-extrabold tracking-[.03em] text-muted uppercase">
                  <span>English (source)</span><span>{name}</span>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {data.strings.map((s) => (
                    <div key={s} className="grid grid-cols-2 items-center gap-3 border-t border-line px-4 py-2.5 first:border-t-0">
                      <span className="text-[13px] leading-snug">{s}</span>
                      <input value={edits[s] ?? row?.strings[s] ?? ''} aria-label={`${name}: ${s}`}
                        onChange={(e) => setEdits((x) => ({ ...x, [s]: e.target.value }))}
                        className="h-9 rounded-[9px] border border-line-strong px-2.5 text-[13px]" />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
                  <span className="text-xs leading-snug text-subtle">Keep ___ and the * marks. Quoted English (“I want”) stays in English.</span>
                  <button type="button" className={btnBrand} onClick={store} disabled={!Object.keys(edits).length || save.isPending}>Save · mark reviewed</button>
                </div>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
