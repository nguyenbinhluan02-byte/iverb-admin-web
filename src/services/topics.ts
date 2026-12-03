import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type CompressOptions, compressImage } from '@/lib/image'
import { supabase } from '@/lib/supabase'
import type { AudioMeta, PartOfSpeech, TranslateResult } from './lessons'
import { generateWordImage, speakWord, uploadLessonMedia } from './lessons'

// Topics admin (backend iverb-supabase TASK-078, docs/solutions/topics.md §5–6).

export type TopicStatus = 'draft' | 'published' | 'archived'

/** CEFR level of a topic (backend TASK-081). */
export type TopicLevel = 'A1' | 'A2' | 'B1' | 'B2'
export const TOPIC_LEVELS: TopicLevel[] = ['A1', 'A2', 'B1', 'B2']

export interface TopicRow {
  id: number
  slug: string
  title: string
  description: string | null
  emoji: string | null
  color: string | null
  /** PNG icon. */
  cover_url: string | null
  category: string | null
  /** CEFR level (TASK-081). Not shown in the app yet. */
  level: TopicLevel | null
  status: TopicStatus
  position: number
  lessons: number
  free_lessons: number
  words: number
  images: number
  /** Translation locales (of 24) where every word is translated. */
  locales_done: number
}

export interface TopicWord {
  id?: number
  word: string
  ipa: string | null
  pos: PartOfSpeech | null
  /** English. */
  meaning: string
  definition: string | null
  /** The word in *stars*. */
  example: string
  example2: string | null
  collocations: string[]
  image_url: string | null
  audio_url: string | null
  audio_meta: AudioMeta | null
  /** Read only: locales (of 24) with a fresh translation. */
  locales_done?: number
}

export interface TopicLesson {
  id?: number
  position?: number
  title: string
  emoji: string | null
  cover_url: string | null
  is_free: boolean
  words: TopicWord[]
}

export interface TopicDetail {
  id: number
  slug: string
  title: string
  description: string | null
  emoji: string | null
  color: string | null
  cover_url: string | null
  category: string | null
  /** CEFR level (TASK-081). Not shown in the app yet. */
  level: TopicLevel | null
  status: TopicStatus
  position: number
  lessons: (TopicLesson & { id: number; position: number })[]
}

export interface WordTranslation {
  locale: string
  meaning: string | null
  example: string | null
  example2: string | null
  status: 'machine' | 'reviewed' | null
  fresh: boolean
}

/** The 24 translation locales (English is the source). */
export const LOCALES: [string, string][] = [
  ['vi', 'Vietnamese'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'],
  ['it', 'Italian'], ['ru', 'Russian'], ['uk', 'Ukrainian'], ['pl', 'Polish'], ['tr', 'Turkish'],
  ['ar', 'Arabic'], ['hi', 'Hindi'], ['id', 'Indonesian'], ['ja', 'Japanese'], ['ko', 'Korean'],
  ['zh', 'Chinese'], ['nl', 'Dutch'], ['cs', 'Czech'], ['el', 'Greek'], ['he', 'Hebrew'],
  ['hu', 'Hungarian'], ['no', 'Norwegian'], ['ro', 'Romanian'], ['sk', 'Slovak'],
]

export const topicKeys = {
  all: ['topics'] as const,
  list: ['topics', 'list'] as const,
  detail: (id: number) => ['topics', 'detail', id] as const,
  translations: (wordId: number) => ['topics', 'word-tr', wordId] as const,
}

// The generated types catch up after the backend deploy (yarn sync:types);
// until then the topic RPCs are called through this loose wrapper.
type Rpc = (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }>
async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (supabase.rpc as unknown as Rpc).call(supabase, fn, args)
  if (error) throw error
  return data as T
}

export function useTopics() {
  return useQuery({ queryKey: topicKeys.list, queryFn: () => rpc<TopicRow[]>('admin_topics') })
}

export function useTopic(id: number) {
  return useQuery({
    queryKey: topicKeys.detail(id),
    queryFn: () => rpc<TopicDetail>('admin_topic', { p_topic_id: id }),
  })
}

function useTopicMutation<V>(fn: (v: V) => Promise<TopicDetail>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (topic) => {
      queryClient.setQueryData(topicKeys.detail(topic.id), topic)
      queryClient.invalidateQueries({ queryKey: topicKeys.list })
    },
  })
}

export type SaveTopicPayload = Partial<
  Pick<TopicDetail, 'id' | 'title' | 'description' | 'emoji' | 'color' | 'cover_url' | 'category' | 'level' | 'status'>
> & { title: string }

export const useSaveTopic = () =>
  useTopicMutation((topic: SaveTopicPayload) => rpc<TopicDetail>('admin_save_topic', { p_topic: topic }))

export const useSaveLesson = (topicId: number) =>
  useTopicMutation((lesson: TopicLesson) =>
    rpc<TopicDetail>('admin_save_topic_lesson', { p_topic_id: topicId, p_lesson: lesson }),
  )

export const useMoveLesson = () =>
  useTopicMutation(({ id, position }: { id: number; position: number }) =>
    rpc<TopicDetail>('admin_move_topic_lesson', { p_lesson_id: id, p_position: position }),
  )

export const useDeleteLesson = () =>
  useTopicMutation((id: number) => rpc<TopicDetail>('admin_delete_topic_lesson', { p_lesson_id: id }))

export function useMoveTopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, position }: { id: number; position: number }) =>
      rpc<TopicRow[]>('admin_move_topic', { p_topic_id: id, p_position: position }),
    onSuccess: (rows) => queryClient.setQueryData(topicKeys.list, rows),
  })
}

export function useWordTranslations(wordId: number | undefined) {
  return useQuery({
    queryKey: topicKeys.translations(wordId ?? 0),
    queryFn: () => rpc<WordTranslation[]>('admin_topic_word_translations', { p_vocab_item_id: wordId }),
    enabled: !!wordId,
  })
}

export function useSaveWordTranslation(wordId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (t: { locale: string; meaning: string; example: string | null; example2: string | null }) =>
      rpc('admin_save_topic_word_translation', {
        p_vocab_item_id: wordId,
        p_locale: t.locale,
        p_meaning: t.meaning,
        p_example: t.example,
        p_example2: t.example2,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: topicKeys.translations(wordId) })
      queryClient.invalidateQueries({ queryKey: topicKeys.all })
    },
  })
}

// ---------------------------------------------------------------- media / AI

export type IconStyle = 'flat' | 'soft' | 'outline'

export const defaultIconPrompt = (title: string) =>
  `An icon that represents "${title.trim()}" for an English vocabulary app.`

/** Square transparent PNG options (2 by default, user 2026-12-02) (Edge Function admin-lesson-media `{icon}`). */
export async function generateIcon(input: { title: string; prompt: string; style: IconStyle; n?: number }) {
  const { data, error } = await supabase.functions.invoke('admin-lesson-media', {
    body: { icon: { ...input, n: input.n ?? 2 } },
  })
  if (error) throw await mediaError(error)
  return (data as { urls: string[] }).urls
}

// TASK-056: pictures sized for where the app shows them (user 2026-12-03: light,
// fast to load). Scene: intro background ~360×180 pt → 1280 px wide, ~60–120 KB.
// Avatar: 74 pt circle → 384×384, ~15–30 KB.
export const SCENE_IMAGE: CompressOptions = { maxEdge: 1280, quality: 0.75 }
export const AVATAR_IMAGE: CompressOptions = { maxEdge: 384, quality: 0.8, square: true }

/** AI avatar options for a dialogue / Talk with AI character (admin-lesson-media `{avatar}`, BE TASK-094). */
export async function generateAvatar(input: { name: string; role?: string; hint?: string; n?: number }) {
  const { data, error } = await supabase.functions.invoke('admin-lesson-media', {
    body: { avatar: { ...input, n: input.n ?? 2 } },
  })
  if (error) throw await mediaError(error)
  return (data as { urls: string[] }).urls
}

/** The chosen AI avatar (1024 px) shrunk to AVATAR_IMAGE and uploaded; its url. */
export async function saveAvatarFrom(url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Could not load the image. Try again.')
  const small = await compressImage(Object.assign(await res.blob(), { name: 'avatar' }), AVATAR_IMAGE)
  return (await uploadLessonMedia(small.file)).url
}

async function mediaError(error: unknown): Promise<Error> {
  const response = (error as { context?: unknown })?.context
  if (response instanceof Response) {
    try {
      const body = (await response.clone().json()) as { error?: unknown }
      if (body?.error === 'not_configured') return new Error('AI is not set up on the server (missing API key).')
      if (body?.error === 'image_failed') return new Error('Could not generate the image. Try again.')
      if (typeof body?.error === 'string') return new Error(body.error)
    } catch {
      // not JSON
    }
  }
  return error instanceof Error ? error : new Error(String(error))
}

/** New word or changed text → new UK female TTS (BE TASK-054 audio_meta). */
export async function ensureAudio(word: TopicWord): Promise<TopicWord> {
  const text = word.word.trim()
  if (word.audio_url && word.audio_meta?.source === 'file') return word
  if (word.audio_url && word.audio_meta?.tts_text === text) return word
  const url = await speakWord(text, 'uk-f')
  return { ...word, audio_url: url, audio_meta: { source: 'tts', voice: 'uk-f', tts_text: text, tts_url: url } }
}

export async function generateTopicWordImage(word: Pick<TopicWord, 'word' | 'pos' | 'example'>, hint?: string) {
  return generateWordImage({ word: word.word, pos: word.pos, example: word.example, hint: hint || null })
}

export const setWordImage = (id: number, url: string | null) =>
  rpc<TopicWord>('admin_set_word_image', { p_vocab_item_id: id, p_image_url: url })

export const wordsWithoutImage = (topicId: number | null, lessonId?: number | null) =>
  rpc<{ id: number; word: string; pos: PartOfSpeech | null; example: string }[]>(
    'admin_topic_words_without_image',
    { p_topic_id: topicId, p_lesson_id: lessonId ?? null },
  )

/** Topic or one lesson, called again until nothing is left (see translateLesson). */
export async function translateTopic(
  target: { topicId: number } | { lessonId: number },
  options: { locales?: string[]; force?: boolean } = {},
): Promise<TranslateResult> {
  const total: TranslateResult = { saved: { cards: 0, words: 0 }, remaining: 0, errors: [] }
  const ids = 'topicId' in target ? { topic_id: target.topicId } : { topic_lesson_id: target.lessonId }
  for (let round = 0; round < 8; round++) {
    const { data, error } = await supabase.functions.invoke('admin-translate', {
      body: { ...ids, locales: options.locales, force: round === 0 && !!options.force },
    })
    if (error) throw await mediaError(error)
    const r = data as TranslateResult
    total.saved.words += r.saved.words
    total.remaining = r.remaining
    total.errors = r.errors
    if (r.remaining === 0) break
  }
  return total
}
