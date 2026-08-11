# apps/web — CLAUDE.md

File này bổ sung cho [CLAUDE.md gốc](../../CLAUDE.md) ở root, áp dụng riêng cho `apps/web`.

## Trạng thái hiện tại

App đang ở dạng scaffold mặc định từ `create-next-app`, chưa có tính năng
nghiệp vụ nào được xây dựng. Khi thêm code mới, ưu tiên đi theo định hướng
kiến trúc trong mục "Định hướng" bên dưới thay vì giữ nguyên style mặc định
của template (ví dụ: title/description trong `app/layout.tsx` vẫn là giá trị
mặc định "Create Next App", cần thay khi bắt đầu xây tính năng thật).

## Tech stack

- Next.js 16 (App Router) — xem `app/`
- React 19
- Tailwind CSS v4 (qua `@tailwindcss/postcss`)
- TypeScript

Chưa cài đặt (sẽ bổ sung theo roadmap ở root CLAUDE.md):
- `@tanstack/react-query` — dùng cho data fetching, KHÔNG dùng Redux/RTK
- `next-pwa` — hỗ trợ PWA

## Quy ước

- Đây là app dành cho 2 nhóm người dùng: bé (giao diện học) và phụ huynh
  (giao diện theo dõi) — cân nhắc tách rõ route/layout cho từng nhóm khi
  xây dựng.
- Không dùng Redux/RTK cho state server — dùng React Query khi được thêm vào.
- Tham khảo `AGENTS.md` trong cùng thư mục: phiên bản Next.js này có breaking
  changes so với kiến thức huấn luyện của AI — đọc docs trong
  `node_modules/next/dist/docs/` trước khi viết code liên quan đến API/convention
  của Next.js.

## Lệnh thường dùng

```bash
pnpm dev      # next dev
pnpm build    # next build
pnpm lint     # eslint
```
