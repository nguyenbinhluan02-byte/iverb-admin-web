# TASK-060: Talk with AI — chọn số quảng cáo và chu kỳ (ngày / tuần / tháng / cả đời)

- **Status:** in-progress
- **Created:** 2026-12-05
- **Branch:** feat/task-060-talk-ai-ad-period

## Mục tiêu
User 2026-12-05: admin chọn số lượt xem quảng cáo cho Talk with AI và chu kỳ: ngày, tuần, tháng hay cả đời
(theo lịch UTC). BE: iverb-supabase TASK-107 (`talk_ai_ad_period`, PR #136).

## Phạm vi
**In scope**
- App config › Talk with AI: ô chọn `talk_ai_ad_period` (Day · Week · Month · Lifetime); `talk_ai_ad_daily` đổi
  nhãn thành "ads per period".

**Out of scope**
- Quảng cáo Lesson / Phrases / Dialogue (giữ 3 / 24 h).

## Checklist
- [x] Model + type `AppConfig`
- [x] Test
- [x] build / lint / test (166 test pass)
- [ ] Thử trên Dev sau khi BE deploy

## File dự kiến thay đổi
- `src/services/appConfig.ts`, `src/features/app-config/appConfigModel.ts` (+ test), `AppConfigPage.test.tsx`

## Notes
