import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AppConfig } from '@/services/appConfig'
import { AppConfigPage } from './AppConfigPage'
import { appConfigDraft } from './draftStore'

const saved: AppConfig = {
  lesson_interstitial_every: 1,
  lesson_native_ad_every: 3,
  story_native_ad_every: 3,
  topic_banner_every: 8,
  day_story_banner: 1,
  question_interstitial_every: 2,
  free_can_answer: 0,
  free_can_reply: 0,
  reply_push_window_minutes: 15,
  verb_detail_interstitial_every: 5,
  answer_trial_days: 30,
  lesson_preview_cards: 2,
  talk_ai_enabled: 0,
  talk_ai_free_total: 1,
  talk_ai_premium_daily: 10,
  talk_ai_max_turns: 16,
  talk_ai_ad_enabled: 1,
  talk_ai_ad_daily: 3,
  talk_ai_ad_period: 1,
  dialogue_speak_pass: 60,
  dialogue_ai_check: 1,
  topic_tab_a1: 1,
  topic_tab_a2: 2,
  topic_tab_b1: 3,
  topic_tab_b2: 3,
  privacy_url: 'https://example.com/privacy',
  terms_url: 'https://example.com/terms',
  latest_version: '3.2.0',
  min_supported_version: '0.0.0',
  latest_version_notes: '',
}
const mutateAsync = vi.fn(async (v: Partial<AppConfig>) => ({ ...saved, ...v }))

const useAppConfigData = { current: saved }
vi.mock('@/services/appConfig', () => ({
  useAppConfig: () => ({ data: useAppConfigData.current, isLoading: false, error: null }),
  useSaveAppConfig: () => ({ mutateAsync, isPending: false }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

describe('AppConfigPage', () => {
  beforeEach(() => {
    appConfigDraft.clear()
    mutateAsync.mockClear()
  })

  it('saves only the changed keys', async () => {
    const user = userEvent.setup()
    render(<AppConfigPage />)

    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled()
    expect(screen.getByText('App versions')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Decrease On lessons' }))
    expect(screen.getByText('Off · no full-screen ads')).toBeInTheDocument()
    expect(screen.getByText('Edited · was 1')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Increase Lesson preview' }))
    await user.click(screen.getByRole('button', { name: 'Save 2 changes' }))
    expect(mutateAsync).toHaveBeenCalledWith({
      lesson_interstitial_every: 0,
      lesson_preview_cards: 3,
    })
    expect(screen.getByRole('button', { name: 'Saved' })).toBeInTheDocument()
  })

  it('the story banner switch saves 0 / 1', async () => {
    const user = userEvent.setup()
    render(<AppConfigPage />)

    const banner = screen.getByRole('switch', { name: 'Banner in past-day story' })
    expect(banner).toHaveAttribute('aria-checked', 'true')
    await user.click(banner)
    expect(banner).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByText('Hidden')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save 1 change' }))
    expect(mutateAsync).toHaveBeenCalledWith({ day_story_banner: 0 })
  })

  it('keys missing on the server are unavailable and do not block saving', async () => {
    const user = userEvent.setup()
    const { day_story_banner: _banner, ...older } = saved
    void _banner
    useAppConfigData.current = older as AppConfig
    render(<AppConfigPage />)

    expect(
      screen.queryByRole('switch', { name: 'Banner in past-day story' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Not on the server yet')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Increase Answer trial' }))
    expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeEnabled()
    useAppConfigData.current = saved
  })

  it('blocks saving an invalid link; Discard resets', async () => {
    const user = userEvent.setup()
    render(<AppConfigPage />)

    const input = screen.getByLabelText('Privacy policy')
    await user.clear(input)
    await user.type(input, 'http://x.com')
    expect(screen.getByText('Must be a full https:// link')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fix errors to save' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(screen.getByLabelText('Privacy policy')).toHaveValue('https://example.com/privacy')
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled()
  })

  it('app versions: semver only, minimum not above latest', async () => {
    const user = userEvent.setup()
    render(<AppConfigPage />)

    const min = screen.getByLabelText('Minimum version')
    await user.clear(min)
    await user.type(min, '3.2')
    expect(screen.getByText('Use a version like 3.2.0')).toBeInTheDocument()

    await user.clear(min)
    await user.type(min, '3.10.0')
    expect(screen.getByText("Can't be higher than the latest version")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fix errors to save' })).toBeDisabled()

    const latest = screen.getByLabelText('Latest version')
    await user.clear(latest)
    await user.type(latest, '3.10.0')
    await user.click(screen.getByRole('button', { name: 'Save 2 changes' }))
    expect(mutateAsync).toHaveBeenCalledWith({
      latest_version: '3.10.0',
      min_supported_version: '3.10.0',
    })
  })

  it("what's new lines: at most 5 lines of 80 characters, trimmed on blur", async () => {
    const user = userEvent.setup()
    render(<AppConfigPage />)

    const notes = screen.getByLabelText("What's new in the latest version")
    await user.type(notes, '1{Enter}2{Enter}3{Enter}4{Enter}5{Enter}6')
    expect(screen.getByText('At most 5 lines')).toBeInTheDocument()

    await user.clear(notes)
    await user.type(notes, 'x'.repeat(81))
    expect(screen.getByText('At most 80 characters per line')).toBeInTheDocument()

    await user.clear(notes)
    await user.type(notes, '  Saved tab {Enter}{Enter}Daily Quiz')
    await user.tab()
    expect(notes).toHaveValue('Saved tab\nDaily Quiz')
    await user.click(screen.getByRole('button', { name: 'Save 1 change' }))
    expect(mutateAsync).toHaveBeenCalledWith({ latest_version_notes: 'Saved tab\nDaily Quiz' })
  })

  it('setting a value back to the saved one is not a change', async () => {
    const user = userEvent.setup()
    render(<AppConfigPage />)
    await user.click(screen.getByRole('button', { name: 'Increase Answer trial' }))
    await user.click(screen.getByRole('button', { name: 'Decrease Answer trial' }))
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled()
  })

  it('Topics levels: chooses the tab of a CEFR level (TASK-058)', async () => {
    render(<AppConfigPage />)
    const a2 = screen.getByRole('radiogroup', { name: 'A2 topics' })
    const beginner = within(a2).getByRole('radio', { name: 'Beginner' })
    expect(within(a2).getByRole('radio', { name: 'Intermediate' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await userEvent.click(beginner)
    expect(beginner).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText(/Edited · was\s+Intermediate/)).toBeInTheDocument()
  })
})
