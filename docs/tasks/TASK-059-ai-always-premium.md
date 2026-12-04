# TASK-059: Talk with AI luôn Premium — ẩn công tắc Free/Premium

- **Status:** done
- **Created:** 2026-12-04
- **Branch:** feat/task-059-ai-always-premium

## Mục tiêu
User 2026-12-04: mọi bài Talk with AI là Premium. User Free có N lượt miễn phí (tổng cả đời, `talk_ai_free_total`, hiện 1),
hết thì xem quảng cáo (giữ 3 lần / 24 h), hết quảng cáo thì chỉ còn nâng cấp Premium. BE: iverb-supabase TASK-103.

## Phạm vi
**In scope**
- ActivityEditor: bài AI không còn công tắc Free/Premium, hiện nhãn "Premium · free conversations + ads".
- App config: sửa mô tả `talk_ai_free_total` và `talk_ai_ad_enabled` cho đúng luật mới.

**Out of scope**
- Logic lượt / quảng cáo (BE TASK-103, app TASK-169).

## Checklist
- [x] Ẩn công tắc cho kind `ai`
- [x] Sửa mô tả config
- [x] yarn test + build

## File dự kiến thay đổi
- `src/features/topics/ActivityEditor.tsx`
- `src/features/app-config/appConfigModel.ts`
