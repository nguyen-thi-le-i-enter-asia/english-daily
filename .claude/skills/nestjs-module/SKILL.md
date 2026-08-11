---
name: nestjs-module
description: Sinh module NestJS mới trong apps/api (controller, service, DTO, spec) theo đúng convention hiện có trong auth/ và children/. Dùng khi thêm feature/resource mới cho backend English Daily (ví dụ lessons, daily-sessions, progress...).
---

# Sinh module NestJS mới cho apps/api

Skill này tái tạo đúng pattern đã dùng trong `apps/api/src/auth` và
`apps/api/src/children` khi thêm một module/resource mới. Đọc kỹ
`apps/api/CLAUDE.md` trước khi bắt đầu — đó là nguồn sự thật cho các quy ước
kiến trúc của backend này.

## Quy trình

1. **Hỏi rõ resource cần tạo** nếu người dùng chưa nói: tên resource (số ít,
   kebab-case cho path, PascalCase cho class), các field cần validate, có cần
   auth (`JwtAuthGuard`) hay không, có scope theo `parentId`/owner hay không.

2. **Kiểm tra Prisma schema** (`packages/database/prisma/schema.prisma`) xem
   model đã tồn tại chưa. Nếu chưa có model, hỏi người dùng có muốn thêm model
   Prisma trước (và chạy `prisma migrate dev` từ `packages/database`) hay chỉ
   scaffold code API trước.

3. **Tạo cấu trúc thư mục** dưới `apps/api/src/<resource>/`:
   ```
   <resource>/
     dto/
       create-<resource>.dto.ts
     <resource>.controller.ts
     <resource>.service.ts
     <resource>.module.ts
     <resource>.service.spec.ts
   ```

4. **DTO** (`dto/create-<resource>.dto.ts`): dùng `class-validator`, theo mẫu
   `apps/api/src/children/dto/create-child.dto.ts` — mỗi field có decorator rõ
   ràng (`@IsString`, `@IsInt`, `@IsOptional`, `@MaxLength`...), không có field
   nào thiếu validation.

5. **Service** (`<resource>.service.ts`), theo mẫu
   `apps/api/src/children/children.service.ts`:
   - Constructor inject `PrismaService` riêng của module này — import từ
     `../../prisma/prisma.service`, **không** dùng PrismaModule global.
   - Nếu resource thuộc sở hữu của user (vd. con thuộc phụ huynh): áp dụng
     **fetch-then-authorize** — `findUnique` theo id trước, nếu không tồn tại
     → `NotFoundException`, nếu tồn tại nhưng không thuộc user hiện tại →
     `ForbiddenException`. Không lọc owner ngay trong `where` của query chính,
     để phân biệt rõ 404 vs 403.
   - Response trả về **snake_case**, map thủ công từ field Prisma
     (camelCase) sang snake_case trong service layer (không trả thẳng object
     Prisma ra ngoài).
   - Dùng Prisma `select` tường minh, không `include` tràn lan.

6. **Controller** (`<resource>.controller.ts`), theo mẫu
   `apps/api/src/children/children.controller.ts`:
   - `@UseGuards(JwtAuthGuard)` ở cấp controller nếu toàn bộ route cần auth.
   - Lấy user hiện tại qua `@Req() request: RequestWithUser` (import type từ
     `../auth/guards/jwt-auth.guard`), không tự parse JWT lại trong controller.
   - `@Param('id', ParseUUIDPipe)` cho mọi id dạng UUID trên path.
   - Không viết business logic trong controller — chỉ gọi service.

7. **Module** (`<resource>.module.ts`): `@Module({ controllers: [...],
   providers: [...Service, PrismaService] })`, export service nếu module khác
   cần dùng lại.

8. **Đăng ký** module mới vào `apps/api/src/app.module.ts` (thêm vào mảng
   `imports`).

9. **Test** (`<resource>.service.spec.ts`): dùng Jest, mock `PrismaService`
   bằng `jest-mock-extended` (đã có trong devDependencies theo CLAUDE.md gốc).
   Test tối thiểu: case tạo thành công, case not-found, case forbidden (nếu
   có ownership check). Đây là module đầu tiên có test thật trong repo — viết
   cẩn thận vì sẽ là mẫu cho các module sau.

## Sau khi sinh code

- Chạy `pnpm run lint` và `pnpm exec jest <resource>` trong `apps/api` để xác
  nhận không có lỗi.
- Nhắc người dùng cập nhật `apps/api/CLAUDE.md` nếu module mới giới thiệu một
  convention mới (ví dụ cách xử lý khác với fetch-then-authorize).

## Không làm

- Không tạo global `PrismaModule` hay global auth guard — repo này cố tình
  không dùng, đã ghi rõ trong `apps/api/CLAUDE.md`.
- Không trả response camelCase thẳng từ Prisma ra client.
- Không thêm abstraction/base class dùng chung cho CRUD nếu người dùng không
  yêu cầu — mỗi module hiện tại được viết độc lập, tường minh.
