# TASK-054: Admin — Dialogue nói: dịch câu trả lời đúng + mức đạt

- **Status:** in-progress
- **Created:** 2026-12-03
- **Branch:** feat/task-054-dialogue-speak

## Mục tiêu
BE iverb-supabase TASK-092 (PR #116): Dialogue cho người học nói câu trả lời; gợi ý là nghĩa câu trả lời đúng theo ngôn ngữ người học; đạt khi nói đúng ≥ `dialogue_speak_pass`% số từ.

## Phạm vi
**In scope**
- `translatedStrings` dialogue thêm `options[answer]` (khớp `private.topic_activity_strings`), ngăn kéo bản dịch hiện câu trả lời đúng.
- App config, nhóm mới "Topics dialogue": `dialogue_speak_pass` (30–100, mặc định 60).

## Checklist
- [x] Code + test (build, lint, vitest 158/158)
- [ ] Thử bằng tài khoản admin sau khi BE lên Dev; dịch lại 22 dialogue

## Notes
- Nối trên TASK-053 (PR #68).
