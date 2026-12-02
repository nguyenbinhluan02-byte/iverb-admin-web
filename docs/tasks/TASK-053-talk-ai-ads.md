# TASK-053: Admin — Talk with AI: xem quảng cáo thêm lượt + trial không mở Topics

- **Status:** in-progress
- **Created:** 2026-12-02
- **Branch:** feat/task-053-talk-ai-ads

## Mục tiêu
BE iverb-supabase TASK-091 (PR #115): user Free hết lượt nói với AI có thể xem rewarded ad để thêm 1 cuộc (chỉ role-play Free); trial Daily quiz không còn mở gì trong Topics.

## Phạm vi
**In scope**
- App config, nhóm Talk with AI: `talk_ai_ad_enabled` (0/1, mặc định 1), `talk_ai_ad_daily` (0–20, mặc định 3).
- Sửa chữ ghi chú Free / Premium ở trang chủ đề và help `talk_ai_free_total` (trial = Free).

**Out of scope**
- App, Edge Function.

## Checklist
- [x] 2 key config + test
- [x] Sửa chữ ghi chú
- [x] build / lint / test

## File dự kiến thay đổi
- `src/features/app-config/appConfigModel.ts`, `appConfigModel.test.ts`, `AppConfigPage.test.tsx`, `src/services/appConfig.ts`
- `src/features/topics/TopicEditorPage.tsx`

## Notes
- Cần BE TASK-091 trên Dev thì 2 key mới lưu được (chưa có thì hiện "unavailable"). Chưa chạy `yarn sync:types`.
- Không tìm thấy chữ nào khác trong admin nói trial mở Topics; đã ghi rõ trong ghi chú trang chủ đề.
