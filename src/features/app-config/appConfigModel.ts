import type { AppConfig, AppConfigKey } from '@/services/appConfig'

// Design v3 "App config". The lesson ad counts lesson opens, like the app
// does. App versions (hidden until app 3.2.0 used them, TASK-045): one
// version for iOS and Android (user decision 2026-11-18).

interface FieldBase {
  key: AppConfigKey
  label: string
  help: string
}

export interface NumberField extends FieldBase {
  kind: 'number'
  min: number
  max: number
  unit: (n: number) => string
  note: (n: number) => string
}

export interface UrlField extends FieldBase {
  kind: 'url'
  placeholder: string
}

/** On / off switch stored as 0 / 1 (an int rule 0–1 on the server). */
export interface ToggleField extends FieldBase {
  kind: 'toggle'
  note: (on: boolean) => string
}

/** Semver 'x.y.z' text, monospace (design v3 "App versions"). */
export interface VersionField extends FieldBase {
  kind: 'version'
  placeholder: string
}

/** Text, one item per line (backend rule kind 'lines', TASK-046). */
export interface LinesField extends FieldBase {
  kind: 'lines'
  maxLines: number
  maxLength: number
  placeholder: string
}

/** One of a few int values, shown as a segmented control (TASK-058). */
export interface ChoiceField extends FieldBase {
  kind: 'choice'
  options: { value: number; label: string }[]
}

export type ConfigField =
  NumberField | UrlField | ToggleField | VersionField | LinesField | ChoiceField

export interface ConfigGroup {
  title: string
  sub: string
  fields: ConfigField[]
}

export const ordinal = (n: number) => {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

export const LEVEL_TABS = [
  { value: 1, label: 'Beginner' },
  { value: 2, label: 'Intermediate' },
  { value: 3, label: 'Advanced' },
]

// Talk with AI ad period (BE TASK-107): UTC calendar, or never starts again
export const AD_PERIODS = [
  { value: 1, label: 'Day' },
  { value: 2, label: 'Week' },
  { value: 3, label: 'Month' },
  { value: 0, label: 'Lifetime' },
]

const plural = (one: string, many: string) => (n: number) => (n === 1 ? one : many)

const adNote = (every: (n: number) => string) => (n: number) =>
  n === 0 ? 'Off · no full-screen ads' : every(n)

export const GROUPS: ConfigGroup[] = [
  {
    title: 'Ads',
    sub: 'Ads shown to free users. Premium users never see them. Set 0 to turn off.',
    fields: [
      {
        kind: 'number',
        key: 'lesson_interstitial_every',
        label: 'On lessons',
        help: 'Shown when the user opens a lesson.',
        min: 0,
        max: 20,
        unit: plural('lesson', 'lessons'),
        note: adNote((n) =>
          n === 1 ? 'Ad on every lesson opened' : `Ad on every ${ordinal(n)} lesson opened`,
        ),
      },
      {
        kind: 'number',
        key: 'question_interstitial_every',
        label: 'On question stories',
        help: 'Shown when the user opens a past day or a saved question.',
        min: 0,
        max: 20,
        unit: plural('story', 'stories'),
        note: adNote((n) =>
          n === 1 ? 'Ad on every story opened' : `Ad on every ${ordinal(n)} story opened`,
        ),
      },
      {
        kind: 'number',
        key: 'lesson_native_ad_every',
        label: 'Inside lessons',
        help: 'An ad card between lesson cards. It does not count toward lesson progress.',
        min: 0,
        max: 20,
        unit: plural('card', 'cards'),
        note: (n) =>
          n === 0
            ? 'Off · no ad cards'
            : n === 1
              ? 'Ad card after every lesson card'
              : `Ad card after every ${n} lesson cards`,
      },
      {
        kind: 'number',
        key: 'story_native_ad_every',
        label: 'Inside question stories',
        help: 'An ad card between questions in the past-day and saved-question stories.',
        min: 0,
        max: 20,
        unit: plural('question', 'questions'),
        note: (n) =>
          n === 0
            ? 'Off · no ad cards'
            : n === 1
              ? 'Ad card after every question'
              : `Ad card after every ${n} questions`,
      },
      {
        kind: 'number',
        key: 'topic_banner_every',
        label: 'Inside Topics lessons',
        help: 'A banner (300×250) between the steps of a Topics lesson. Banner only, no native ads.',
        min: 0,
        max: 50,
        unit: plural('step', 'steps'),
        note: (n) =>
          n === 0
            ? 'Off · no banners'
            : n === 1
              ? 'Banner after every step'
              : `Banner after every ${n} steps`,
      },
      {
        kind: 'toggle',
        key: 'day_story_banner',
        label: 'Banner in past-day story',
        help: 'The banner under the date when a past day is opened from the week strip.',
        note: (on) => (on ? 'Shown' : 'Hidden'),
      },
      {
        kind: 'number',
        key: 'verb_detail_interstitial_every',
        label: 'After verb details',
        help: 'Shown when the user closes a verb detail screen.',
        min: 0,
        max: 50,
        unit: plural('verb', 'verbs'),
        note: adNote((n) =>
          n === 1 ? 'Ad after every verb detail' : `Ad after every ${ordinal(n)} verb detail`,
        ),
      },
    ],
  },
  {
    title: 'Free trial & preview',
    sub: 'What new and free users can access before upgrading.',
    fields: [
      {
        kind: 'toggle',
        key: 'free_can_answer',
        label: 'Free users can answer',
        help: 'Signed-in users without premium answer daily questions like in the answer trial: answer and explanation. Ads stay.',
        note: (on) => (on ? 'On · everyone signed in' : 'Off · premium and trial only'),
      },
      {
        kind: 'toggle',
        key: 'free_can_reply',
        label: 'Free users can reply',
        help: 'Signed-in users without premium reply to answers in Community. Apps before 3.2.0 show Reply but get an error when it is off.',
        note: (on) => (on ? 'On · everyone signed in' : 'Off · premium and trial only'),
      },
      {
        kind: 'number',
        key: 'answer_trial_days',
        label: 'Answer trial',
        help: 'Days a new user can see answers and explanations for free.',
        min: 0,
        max: 365,
        unit: plural('day', 'days'),
        note: (n) => (n === 0 ? 'No trial' : `Ends ${n} ${n === 1 ? 'day' : 'days'} after sign-up`),
      },
      {
        kind: 'number',
        key: 'lesson_preview_cards',
        label: 'Lesson preview',
        help: 'Cards users without premium (guests included) can open. 0 = every card, lessons open to everyone.',
        min: 0,
        max: 20,
        unit: plural('card', 'cards'),
        note: (n) =>
          n === 0
            ? 'Off · lessons open to everyone'
            : `First ${n} ${n === 1 ? 'card' : 'cards'} free, then Unlock`,
      },
    ],
  },
  {
    // TASK-058 (BE TASK-100): Topics screen filters by level tab; each topic has a CEFR level
    title: 'Topics levels',
    sub: 'The Topics screen filters by All · Beginner · Intermediate · Advanced. Choose the tab for each CEFR level of a topic. Topics without a level are only in All.',
    fields: (['a1', 'a2', 'b1', 'b2'] as const).map((l): ChoiceField => ({
      kind: 'choice',
      key: `topic_tab_${l}`,
      label: `${l.toUpperCase()} topics`,
      help: `Tab that shows the ${l.toUpperCase()} topics.`,
      options: LEVEL_TABS,
    })),
  },
  {
    // TASK-054 (BE TASK-092): spoken Topics dialogues
    title: 'Topics dialogue',
    sub: 'Learners say each reply out loud.',
    fields: [
      {
        // TASK-055 (BE TASK-093)
        kind: 'toggle',
        key: 'dialogue_ai_check',
        label: 'AI checks spoken replies',
        help: 'AI accepts any reply that answers the other person, even in other words; grammar mistakes pass with a corrected version. Off: the app matches the words of the right reply. Guests always use word matching.',
        note: (on) => (on ? 'On · checked by meaning' : 'Off · word matching on the phone'),
      },
      {
        kind: 'number',
        key: 'dialogue_speak_pass',
        label: 'Words to say right (word matching)',
        help: 'Share of the right reply’s words the learner must say for the reply to count, when AI checking is off, fails or the learner is a guest.',
        min: 30,
        max: 100,
        unit: () => '%',
        note: (n) =>
          n === 100 ? 'Every word of the reply' : `At least ${n}% of the reply’s words`,
      },
    ],
  },
  {
    // TASK-052 (BE TASK-088): spoken role-play with an AI in Topics
    title: 'Talk with AI',
    sub: 'Spoken role-plays with an AI in Topics. A conversation counts once the learner sends the first message.',
    fields: [
      {
        kind: 'toggle',
        key: 'talk_ai_enabled',
        label: 'Show Talk with AI in the app',
        help: 'Shows or hides every AI role-play in the app.',
        note: (on) => (on ? 'On · role-plays shown in Topics' : 'Off · hidden in the app'),
      },
      {
        kind: 'number',
        key: 'talk_ai_free_total',
        label: 'Free users: AI conversations in total (ever)',
        help: 'Conversations a signed-in user without Premium (Daily quiz trial included) can have, ever. Every AI role-play is Premium; these free conversations open any of them.',
        min: 0,
        max: 20,
        unit: plural('conversation', 'conversations'),
        note: (n) =>
          n === 0
            ? 'Off · Premium only'
            : `${n} free ${n === 1 ? 'conversation' : 'conversations'} in total`,
      },
      {
        kind: 'number',
        key: 'talk_ai_premium_daily',
        label: 'Premium: AI conversations per 24 h (fair use)',
        help: 'Conversations a Premium user can start in any 24 hours.',
        min: 1,
        max: 100,
        unit: plural('conversation', 'conversations'),
        note: (n) => `Up to ${n} ${n === 1 ? 'conversation' : 'conversations'} per 24 h`,
      },
      {
        kind: 'number',
        key: 'talk_ai_max_turns',
        label: 'Learner messages per conversation',
        help: 'The conversation ends after this many messages from the learner.',
        min: 4,
        max: 30,
        unit: plural('message', 'messages'),
        note: (n) => `Ends after ${n} learner messages`,
      },
      // TASK-053 (BE TASK-091): rewarded ad for one more conversation
      {
        kind: 'toggle',
        key: 'talk_ai_ad_enabled',
        label: 'Free users can watch an ad for one more AI conversation',
        help: 'When the free conversations are used up, an ad opens one more conversation on any role-play. When the ads of the period are used up, only Upgrade to Premium is shown.',
        note: (on) => (on ? 'On · ad for one more conversation' : 'Off · no ads for Talk with AI'),
      },
      // TASK-060 (BE TASK-107): how many ads over what period (UTC calendar)
      {
        kind: 'choice',
        key: 'talk_ai_ad_period',
        label: 'Talk with AI ads: period',
        help: 'The ad count starts again each day at 00:00, each Monday or on the 1st of the month (UTC). Lifetime: it never starts again.',
        options: AD_PERIODS,
      },
      {
        kind: 'number',
        key: 'talk_ai_ad_daily',
        label: 'Talk with AI ads per period',
        help: 'Its own count, not shared with lesson ads. The app says “today”, “this week”, “this month” or nothing for lifetime.',
        min: 0,
        max: 20,
        unit: plural('ad', 'ads'),
        note: (n) =>
          n === 0 ? 'Off · no ads' : `Up to ${n} ${n === 1 ? 'ad' : 'ads'} in each period`,
      },
    ],
  },
  {
    title: 'Notifications',
    sub: 'Pushes the server sends to one user.',
    fields: [
      {
        kind: 'number',
        key: 'reply_push_window_minutes',
        label: 'Reply push window',
        help: 'After a reply push, later replies to the same answer send no push for this long. 0 = a push for every reply.',
        min: 0,
        max: 1440,
        unit: plural('minute', 'minutes'),
        note: (n) =>
          n === 0
            ? 'A push for every reply'
            : `At most one push per answer every ${n} ${n === 1 ? 'minute' : 'minutes'}`,
      },
    ],
  },
  {
    title: 'App versions',
    sub: 'Users below the minimum version must update before using the app. One version for iOS and Android: change it when both stores have the new build.',
    fields: [
      {
        kind: 'version',
        key: 'latest_version',
        label: 'Latest version',
        help: 'Users below this see an optional “Update available” prompt, once per version. 0.0.0 = off.',
        placeholder: '3.2.0',
      },
      {
        kind: 'lines',
        key: 'latest_version_notes',
        label: "What's new in the latest version",
        help: 'Listed in the “Update available” prompt, one feature per line. Empty = a short generic sentence.',
        maxLines: 5,
        maxLength: 80,
        placeholder: 'Saved tab for lessons, words and questions\nDaily Quiz in two steps',
      },
      {
        kind: 'version',
        key: 'min_supported_version',
        label: 'Minimum version',
        help: 'Users below this must update: the app is blocked until they do. 0.0.0 = off.',
        placeholder: '3.0.0',
      },
    ],
  },
  {
    title: 'Legal links',
    sub: 'Opened from Settings and the sign-up screen.',
    fields: [
      {
        kind: 'url',
        key: 'privacy_url',
        label: 'Privacy policy',
        help: 'Public page with the privacy policy.',
        placeholder: 'https://',
      },
      {
        kind: 'url',
        key: 'terms_url',
        label: 'Terms of use',
        help: 'Public page with the terms of use.',
        placeholder: 'https://',
      },
    ],
  },
]

export const FIELDS: ConfigField[] = GROUPS.flatMap((g) => g.fields)

export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

/** Design: typing keeps digits only, empty → 0, then clamps to the range. */
export const parseNumberInput = (text: string, field: NumberField) => {
  const n = parseInt(text.replace(/\D/g, ''), 10)
  return clamp(Number.isNaN(n) ? 0 : n, field.min, field.max)
}

const SEMVER = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/

/** -1 / 0 / 1, both 'x.y.z'. */
export const compareVersions = (a: string, b: string) => {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1
  }
  return 0
}

/** '' when valid. Same rules as the server (admin_save_app_config), which
 * also checks min ≤ latest (needs the other values). */
export function fieldError(
  field: ConfigField,
  value: AppConfig[AppConfigKey] | undefined,
  values?: Partial<AppConfig>,
): string {
  if (field.kind === 'toggle') return value === 0 || value === 1 ? '' : 'Must be on or off'
  if (field.kind === 'choice')
    return field.options.some((o) => o.value === value) ? '' : 'Choose one of the options'
  if (field.kind === 'lines') {
    if (typeof value !== 'string') return 'Must be text'
    const lines = value.split('\n')
    if (value && lines.length > field.maxLines) return `At most ${field.maxLines} lines`
    if (lines.some((l) => l.length > field.maxLength))
      return `At most ${field.maxLength} characters per line`
    return ''
  }
  if (field.kind === 'version') {
    if (typeof value !== 'string' || !SEMVER.test(value)) return 'Use a version like 3.2.0'
    const latest = values?.latest_version
    if (
      field.key === 'min_supported_version' &&
      typeof latest === 'string' &&
      SEMVER.test(latest) &&
      compareVersions(value, latest) > 0
    )
      return "Can't be higher than the latest version"
    return ''
  }
  if (field.kind === 'url')
    return typeof value === 'string' && /^https:\/\/\S+\.\S+$/.test(value)
      ? ''
      : 'Must be a full https:// link'
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= field.min &&
    value <= field.max
    ? ''
    : `Use a number from ${field.min} to ${field.max}`
}

export function saveLabel(changed: number, hasErrors: boolean) {
  if (!changed) return 'Saved'
  if (hasErrors) return 'Fix errors to save'
  return `Save ${changed} ${changed === 1 ? 'change' : 'changes'}`
}
