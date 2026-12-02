import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { audioTexts, spoken, type ActivityContent, type ActivityKind } from '@/features/topics/activityModel'
import { speakWord } from './lessons'

// Useful phrases sets + dialogues of a topic (admin TASK-050, backend TASK-083,
// iverb-supabase docs/solutions/topics.md §8).

export interface TopicActivity {
  id: number
  topic_id: number
  kind: ActivityKind
  position: number
  title: string
  emoji: string | null
  is_free: boolean
  content: ActivityContent
  /** {"<English sentence>": "<mp3 url>"} */
  audio: Record<string, string>
  /** English strings shown translated in the app. */
  strings: string[]
  /** Locales (of 24) with every string translated. */
  locales_done: number
}

export type ActivityDraft = Omit<TopicActivity, 'id' | 'topic_id' | 'position' | 'strings' | 'locales_done'> & { id?: number }

export interface ActivityTranslations {
  strings: string[]
  locales: { locale: string; strings: Record<string, string>; status: 'machine' | 'reviewed' | null; fresh: boolean }[]
}

export const activityKeys = {
  list: (topicId: number) => ['topics', 'activities', topicId] as const,
  translations: (id: number) => ['topics', 'activity-tr', id] as const,
}

type Rpc = (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }>
async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase.rpc as unknown as Rpc).call(supabase, fn, args)
  if (error) throw error
  return data as T
}

export function useTopicActivities(topicId: number) {
  return useQuery({
    queryKey: activityKeys.list(topicId),
    queryFn: () => rpc<TopicActivity[]>('admin_topic_activities', { p_topic_id: topicId }),
  })
}

function useListMutation<V>(topicId: number, fn: (v: V) => Promise<TopicActivity[]>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (rows) => queryClient.setQueryData(activityKeys.list(topicId), rows),
  })
}

export const useSaveActivity = (topicId: number) =>
  useListMutation(topicId, (a: ActivityDraft) => rpc<TopicActivity[]>('admin_save_topic_activity', { p_topic_id: topicId, p_activity: a }))

export const useMoveActivity = (topicId: number) =>
  useListMutation(topicId, ({ id, position }: { id: number; position: number }) =>
    rpc<TopicActivity[]>('admin_move_topic_activity', { p_activity_id: id, p_position: position }),
  )

export const useDeleteActivity = (topicId: number) =>
  useListMutation(topicId, (id: number) => rpc<TopicActivity[]>('admin_delete_topic_activity', { p_activity_id: id }))

export function useActivityTranslations(id: number | undefined) {
  return useQuery({
    queryKey: activityKeys.translations(id ?? 0),
    queryFn: () => rpc<ActivityTranslations>('admin_topic_activity_translations', { p_activity_id: id }),
    enabled: !!id,
  })
}

export function useSaveActivityTranslation(id: number, topicId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (t: { locale: string; strings: Record<string, string> }) =>
      rpc<ActivityTranslations>('admin_save_topic_activity_translation', { p_activity_id: id, p_locale: t.locale, p_strings: t.strings }),
    onSuccess: (data) => {
      queryClient.setQueryData(activityKeys.translations(id), data)
      queryClient.invalidateQueries({ queryKey: activityKeys.list(topicId) })
    },
  })
}

/** Missing audio for the sentences read aloud (Google TTS; uk-f learner, uk-m the other person). Old urls are kept. */
export async function withAudio(kind: ActivityKind, content: ActivityContent, audio: Record<string, string>) {
  const next: Record<string, string> = {}
  for (const [text, voice] of audioTexts(kind, content)) {
    next[text] = audio[text] ?? (await speakWord(spoken(text), voice))
  }
  return next
}

/** Machine translation of one activity into the 23 other languages (called again until done). */
export async function translateActivity(id: number, force = false) {
  let saved = 0
  let errors: { locale: string; item: string; error: string }[] = []
  for (let round = 0; round < 6; round++) {
    const { data, error } = await supabase.functions.invoke('admin-translate', {
      body: { topic_activity_id: id, force: round === 0 && force },
    })
    if (error) throw error
    const r = data as { saved: { activities: number }; remaining: number; errors: typeof errors }
    saved += r.saved.activities
    errors = r.errors
    if (r.remaining === 0) break
  }
  return { saved, errors }
}
