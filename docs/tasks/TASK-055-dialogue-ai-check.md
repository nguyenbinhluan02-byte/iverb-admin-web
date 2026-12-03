# TASK-055: Công tắc "AI checks spoken replies" (Dialogue nói)

- **Status:** in-progress
- **Created:** 2026-12-03
- **Branch:** feat/task-055-dialogue-ai-check

## Mục tiêu
BE TASK-093: AI chấm câu nói trong Dialogue theo ý (user 2026-12-03). Admin bật/tắt bằng `dialogue_ai_check`.

## Phạm vi
**In scope**
- App config › Topics dialogue: toggle `dialogue_ai_check`; ghi rõ `dialogue_speak_pass` chỉ dùng khi chấm theo từ.

**Out of scope**
- Chỉnh prompt / model (Edge Function, env `DIALOGUE_CHECK_MODEL`).

## Checklist
- [x] Field + type + test
- [x] yarn build / lint / test (159/159)
- [ ] BE TASK-093 merge + db push Dev

## File dự kiến thay đổi
- `src/features/app-config/appConfigModel.ts`, `src/services/appConfig.ts`, tests

## Notes
- BE: iverb-supabase TASK-093 (PR #118). App: TASK-150.
