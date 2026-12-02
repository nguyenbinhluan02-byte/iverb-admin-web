# TASK-052: Admin — Talk with AI (role-play nói với AI) trong Topics + App config

- **Status:** in-progress
- **Created:** 2026-12-02
- **Branch:** feat/task-052-talk-ai-admin

## Mục tiêu
BE iverb-supabase TASK-088 (PR #114) thêm activity kind `'ai'` (role-play nói với AI) và 4 key app config. Admin soạn role-play trong trang sửa chủ đề và chỉnh giới hạn ở App config.

## Phạm vi
**In scope**
- `activityModel`: kind `'ai'` (`AiContent`), `blankContent`, `contentProblems` (giống `private.topic_activity_problem`), `cleanContent`, `audioTexts` (chỉ câu mở đầu, theo giọng), `translatedStrings` (scenario rồi từng mission goal), `activityMeta`.
- Trang chủ đề: mục "Talk with AI" (thêm, sửa, xoá, đổi thứ tự, Free / Premium, bản dịch) giống dialogue.
- Editor: scenario, tên + vai AI, emoji, level, giọng, câu mở đầu, chi tiết ẩn cho AI (setting), 1–4 mission (goal + hint).
- App config: nhóm "Talk with AI" với `talk_ai_enabled`, `talk_ai_free_total`, `talk_ai_premium_daily`, `talk_ai_max_turns`.
- Unit test model.
- (BE TASK-089) "Words to practise": chọn ≤10 từ của các bài trong chủ đề (`content.words`, vocab id) + `use_words` ("dùng ít nhất N từ", 0 = tắt).

**Out of scope**
- Edge Function talk-ai, app — làm ở repo khác.
- `yarn sync:types` (Dev chưa deploy).

## Checklist
- [x] activityModel + test
- [x] ActivityEditor: AiFields
- [x] TopicEditorPage: mục Talk with AI
- [x] App config: 4 key + test
- [x] build / lint / test
- [x] Words to practise (words / use_words) + test

## File dự kiến thay đổi
- `src/features/topics/activityModel.ts`, `activityModel.test.ts`, `ActivityEditor.tsx`, `TopicEditorPage.tsx`, `ActivityTranslations.tsx`
- `src/features/app-config/appConfigModel.ts`, `appConfigModel.test.ts`, `AppConfigPage.test.tsx`, `src/services/appConfig.ts`

## Notes
- Role-play AI mới mặc định Premium (như dialogue). Role-play AI không mở bằng quảng cáo (BE trả `premium_only`).
- Đổi giọng → bỏ audio cũ của câu mở đầu để thu lại khi lưu (audio map chỉ theo text).
- Cần BE TASK-088 trên Dev thì mới lưu được kind `'ai'` và 4 key config (key chưa có trên server hiện "unavailable", không chặn lưu).
- Words to practise (user 2026-12-02, BE TASK-089, migration 20261202000500): danh sách từ lấy từ `topic.lessons[].words` đã lưu (id = `vocab_items.id`, bỏ trùng; từ chưa lưu của bài đang sửa chưa có). Hiện word + meaning + tên bài; xoá, đổi thứ tự được.
- `use_words`: lần đầu thêm từ = min(4, số từ); còn để mặc định thì đi theo min(4, số từ) khi thêm / bớt; admin đã sửa thì chỉ kẹp về ≤ số từ. Không chọn từ nào → không lưu `words` / `use_words`.
- Từ đã chọn nhưng không còn trong bài nào của chủ đề hiện `#id · not in this topic’s lessons` (vẫn xoá được).
