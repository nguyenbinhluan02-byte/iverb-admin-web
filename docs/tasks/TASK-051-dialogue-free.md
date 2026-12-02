# TASK-051: Admin — Dialogue chọn được Free / Premium

- **Status:** done
- **Created:** 2026-12-02
- **Branch:** feat/task-051-dialogue-free

## Mục tiêu
User (2026-12-02): dialogue chọn Free / Premium như bài khác. BE: iverb-supabase TASK-086.

## Phạm vi
**In scope**: nút Free / Premium cho dialogue trong panel soạn; chữ ghi chú cột trái.
**Out of scope**: —

## Checklist
- [x] ActivityEditor: Segmented cho cả dialogue
- [x] build / lint / test

## File dự kiến thay đổi
- `src/features/topics/ActivityEditor.tsx`, `src/features/topics/TopicEditorPage.tsx`

## Notes
- Dialogue mới mặc định Premium. Cần BE TASK-086 trên Dev để lưu được dialogue Free.
