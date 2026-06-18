# English Daily — CLAUDE.md

File này được AI/Claude Code đọc tự động mỗi khi làm việc trong dự án.
Không xoá hoặc sửa file này trừ khi có thay đổi kiến trúc lớn.

## Tổng quan dự án

Ứng dụng học tiếng Anh 10 phút/ngày cho học sinh tiểu học lớp 1–5.
Hai nhóm người dùng: bé (học) và phụ huynh (theo dõi).

## Monorepo structure

```text
english-daily/
├── apps/
│   ├── api/          ← NestJS backend (API)
│   └── web/          ← Next.js frontend (Sprint 5+)
├── packages/
│   ├── database/     ← Prisma schema, migrations & Client
│   ├── shared-types/ ← TypeScript types dùng chung
│   └── ui/           ← Component library (Sprint 5+)
├── docs/             ← ADR, API spec
├── CLAUDE.md         ← file này
└── package.json      ← root workspace

Tech stack
Backend (apps/api)
Runtime: Node.js 20 LTS

Framework: NestJS 10

ORM: Prisma

Database: PostgreSQL 15

Auth: JWT (magic link, không dùng password)

Validation: class-validator + class-transformer

Test: Jest + jest-mock-extended (cho Prisma)

Frontend (apps/web — Sprint 5+)
Next.js 14 (App Router)

Tailwind CSS

React Query (@tanstack/query) — KHÔNG dùng Redux/RTK

PWA (next-pwa)