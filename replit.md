# ContentOps AI

## Overview

Enterprise Content Operations Platform with multi-agent AI pipeline. Automates the full lifecycle of content: draft → brand review → legal compliance → localization → multi-channel distribution, with human-in-the-loop approval gates.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 18 + Vite, TanStack Query, Recharts, shadcn/ui, Tailwind CSS
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server with pipeline orchestration
│   │   └── src/
│   │       ├── lib/pipeline.ts  # 5-agent pipeline: Draft, Brand Review, Legal, Localization, Distribution
│   │       └── routes/          # content.ts, metrics.ts, compliance.ts
│   └── content-ops/        # React + Vite frontend (ContentOps AI dashboard)
│       └── src/pages/      # Dashboard, Pipeline, ContentList, NewContent, Compliance
├── lib/
│   ├── api-spec/           # OpenAPI 3.1 spec + Orval codegen
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle ORM schema (content, pipeline_events, compliance_flags)
├── scripts/src/seed.ts     # Demo data seeder
├── README.md               # Setup instructions
├── ARCHITECTURE.md         # 2-page architecture document with system diagram and agent roles
└── IMPACT_MODEL.md         # Quantified business impact model ($1.47M annual value)
```

## Key Features

- 5-stage multi-agent pipeline with full event logging
- Human approval gate (pending_approval status)
- Brand governance compliance scoring (0-100)
- Content intelligence dashboard with Recharts charts
- Multi-channel distribution (LinkedIn, Twitter, Email, Blog)

## Database Schema

- `content` — content pieces with status, compliance/engagement scores
- `pipeline_events` — full audit log of agent actions
- `compliance_flags` — brand governance flags (tone/terminology/regulatory/brand)

## API Endpoints

- `GET/POST /api/content` — list/create content
- `GET/PATCH/DELETE /api/content/:id` — manage content
- `POST /api/content/:id/submit` — trigger agent pipeline
- `POST /api/content/:id/approve|reject` — human gate
- `POST /api/content/:id/publish` — publish to channels
- `GET /api/content/:id/pipeline-events` — event log
- `GET /api/metrics` — dashboard analytics
- `GET /api/compliance-flags` — brand governance flags
- `POST /api/compliance-flags/:id/resolve` — resolve flag

## Submission Documents

- `README.md` — GitHub repo README with full setup instructions
- `ARCHITECTURE.md` — 1-2 page architecture document with agent roles and error-handling
- `IMPACT_MODEL.md` — Quantified impact model ($1.47M annual value, 718% ROI)

## Dev Commands

- `pnpm --filter @workspace/api-spec run codegen` — regenerate types after spec changes
- `pnpm --filter @workspace/db run push` — push schema changes
- `pnpm --filter @workspace/scripts run seed` — seed demo data
