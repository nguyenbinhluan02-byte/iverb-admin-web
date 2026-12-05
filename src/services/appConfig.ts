import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

// api.admin_get_app_config / api.admin_save_app_config (iverb-supabase TASK-060).

export interface AppConfig {
  lesson_interstitial_every: number
  lesson_native_ad_every: number
  story_native_ad_every: number
  // banner between Topics lesson steps (BE TASK-079), 0 = off
  topic_banner_every: number
  day_story_banner: number
  question_interstitial_every: number
  free_can_answer: number
  free_can_reply: number
  reply_push_window_minutes: number
  verb_detail_interstitial_every: number
  answer_trial_days: number
  lesson_preview_cards: number
  // Talk with AI (BE TASK-088)
  talk_ai_enabled: number
  talk_ai_free_total: number
  talk_ai_premium_daily: number
  talk_ai_max_turns: number
  // rewarded ad for one more conversation (BE TASK-091)
  talk_ai_ad_enabled: number
  talk_ai_ad_daily: number
  // its period: 1 day · 2 week · 3 month (UTC calendar) · 0 lifetime (BE TASK-107)
  talk_ai_ad_period: number
  // spoken dialogues: % of the right reply's words to say (BE TASK-092)
  dialogue_speak_pass: number
  // spoken dialogues checked by AI, 0/1 (BE TASK-093)
  dialogue_ai_check: number
  // Topics tab of each CEFR level: 1 Beginner, 2 Intermediate, 3 Advanced (BE TASK-100)
  topic_tab_a1: number
  topic_tab_a2: number
  topic_tab_b1: number
  topic_tab_b2: number
  privacy_url: string
  terms_url: string
  latest_version: string
  min_supported_version: string
  latest_version_notes: string
}

export type AppConfigKey = keyof AppConfig

export const appConfigKeys = { all: ['app-config'] as const }

export function useAppConfig() {
  return useQuery({
    queryKey: appConfigKeys.all,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_get_app_config')
      if (error) throw error
      return data as unknown as AppConfig
    },
  })
}

/** Saves only the changed keys in one call; the server checks every value. */
export function useSaveAppConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (values: Partial<AppConfig>) => {
      const { data, error } = await supabase.rpc('admin_save_app_config', { p_values: values })
      if (error) throw error
      return data as unknown as AppConfig
    },
    onSuccess: (data) => queryClient.setQueryData(appConfigKeys.all, data),
  })
}
