import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { generateTopicWordImage, setWordImage, topicKeys, translateTopic, wordsWithoutImage } from '@/services/topics'
import type { BulkJob } from './parts'
import { runPool } from './topicsModel'

/** State + runner for BulkModal: AI images (4 at a time) or translations. */
export function useBulk() {
  const queryClient = useQueryClient()
  const [job, setJob] = useState<BulkJob | null>(null)
  const [count, setCount] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(0)
  const [failed, setFailed] = useState(0)
  const [words, setWords] = useState<Awaited<ReturnType<typeof wordsWithoutImage>>>([])

  const open = async (next: BulkJob) => {
    setJob(next)
    setDone(0)
    setFailed(0)
    setRunning(false)
    if (next.kind === 'tr') {
      setCount(next.words)
      return
    }
    setCount(null)
    try {
      const list = await wordsWithoutImage(next.topicId, next.lessonId)
      setWords(list)
      setCount(list.length)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
      setJob(null)
    }
  }

  const run = async () => {
    if (!job) return
    setRunning(true)
    try {
      if (job.kind === 'img') {
        await runPool(
          words,
          4,
          async (w) => {
            try {
              await setWordImage(w.id, await generateTopicWordImage(w))
            } catch {
              setFailed((f) => f + 1)
            }
          },
          () => setDone((d) => d + 1),
        )
      } else if ('all' in job.target) {
        for (const t of job.target.all) {
          const r = await translateTopic({ topicId: t.id })
          setFailed((f) => f + r.errors.length)
          setDone((d) => d + t.words)
        }
      } else {
        const r = await translateTopic(job.target)
        setFailed(r.errors.length)
        setDone(count ?? 0)
      }
      toast.success(job.kind === 'img' ? 'Images ready' : 'Translations ready · review them per word')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e))
    } finally {
      setRunning(false)
      queryClient.invalidateQueries({ queryKey: topicKeys.all })
    }
  }

  const close = () => {
    if (running) return
    setJob(null)
  }

  return { open, modal: { job, count, running, done, failed, onRun: run, onClose: close } }
}
