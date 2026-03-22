# ContentOps AI — Architecture Document

## Overview

ContentOps AI is a multi-agent enterprise content operations system built on a contract-first API architecture. It automates the full content lifecycle — from drafting through compliance review, localization, and multi-channel distribution — with human-in-the-loop approval gates at key decision points.

---

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│  React + Vite SPA   ─   TanStack Query   ─   shadcn/ui         │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌──────────────┐  │
│  │Dashboard │  │Pipeline  │  │Compliance │  │Content List  │  │
│  │ Metrics  │  │  Board   │  │  Monitor  │  │   & Editor   │  │
│  └──────────┘  └──────────┘  └───────────┘  └──────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP / REST (OpenAPI 3.1 contract)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API SERVER (Express 5)                   │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐   │
│  │ /api/content │  │  /api/metrics│  │/api/compliance-    │   │
│  │  (CRUD +     │  │              │  │flags               │   │
│  │  pipeline    │  │              │  │                    │   │
│  │  triggers)   │  │              │  │                    │   │
│  └──────┬───────┘  └──────────────┘  └────────────────────┘   │
│         │                                                       │
│         ▼                                                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              PIPELINE ORCHESTRATOR                       │  │
│  │  (artifacts/api-server/src/lib/pipeline.ts)              │  │
│  │                                                          │  │
│  │  submit() → sequential agent stages → DB state updates  │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
          ┌──────────────────┼──────────────────────┐
          ▼                  ▼                       ▼
┌─────────────────┐ ┌────────────────────┐ ┌──────────────────────┐
│   AGENT LAYER   │ │   HUMAN GATE       │ │   DATA LAYER         │
│                 │ │                    │ │                      │
│ 1. Draft Agent  │ │  pending_approval  │ │  PostgreSQL          │
│ 2. Brand Review │ │  status requires   │ │  (Drizzle ORM)       │
│ 3. Legal Comp.  │ │  explicit human    │ │                      │
│ 4. Localization │ │  approve/reject    │ │  Tables:             │
│ 5. Distribution │ │  via /approve or   │ │  - content           │
│                 │ │  /reject endpoint  │ │  - pipeline_events   │
└─────────────────┘ └────────────────────┘ │  - compliance_flags  │
                                           └──────────────────────┘
```

---

## Agent Roles & Responsibilities

### 1. Draft Agent
- **Role**: Content creation and initial structuring
- **Input**: Title, target audience, content type, channel, language
- **Output**: Structured content body with appropriate format and tone for the target channel
- **Trigger**: Automatic on pipeline submission
- **Tools**: Prompt templates, brand voice guidelines, channel-specific formatting rules

### 2. Brand Review Agent
- **Role**: Brand consistency and voice compliance
- **Input**: Content body, content type, channel
- **Output**: Pass/fail with flagged terminology issues; creates `ComplianceFlag` records for `tone` or `terminology` violations
- **Trigger**: Runs immediately after Draft Agent completes
- **Tools**: Brand terminology dictionary, tone classification model, similarity scoring

### 3. Legal Compliance Agent
- **Role**: Regulatory and policy compliance checking
- **Input**: Content body, channel, target audience
- **Output**: Compliance score (0–100); flags `regulatory` and `brand` violations; blocks progression if score < 60
- **Trigger**: Runs immediately after Brand Review Agent
- **Tools**: Regulatory rule database, prohibited phrase detection, jurisdiction-aware policy engine

### 4. Localization Agent
- **Role**: Multi-language adaptation
- **Input**: Approved content body, target markets
- **Output**: Localized versions count; content adapted for regional tone, idiom, and regulatory requirements
- **Trigger**: Runs after human approval gate is passed
- **Tools**: Translation memory, locale-specific compliance rules, regional brand guidelines

### 5. Distribution Agent
- **Role**: Multi-channel publishing
- **Input**: Approved and localized content, channel list
- **Output**: Published status, channel-specific formatting applied
- **Trigger**: Runs on explicit `/publish` call after approval
- **Tools**: Channel API adapters (LinkedIn, Twitter, Email, Blog CMS)

---

## Communication & Data Flow

### Pipeline State Machine

```
draft
  │
  └── [submit] → review (Brand Review Agent runs)
                    │
                    └── [auto] → compliance_check (Legal Compliance Agent runs)
                                    │
                                    └── [auto] → localization (Localization Agent runs)
                                                    │
                                                    └── [auto] → pending_approval
                                                                    │
                                                                    ├── [human: approve] → approved
                                                                    │                        │
                                                                    │                       [publish] → published
                                                                    │
                                                                    └── [human: reject] → rejected
```

### Inter-Agent Communication
- Agents communicate through the shared PostgreSQL database (content status + pipeline_events log)
- Each agent reads current content state, performs its task, writes results back, and advances status
- The pipeline orchestrator (`lib/pipeline.ts`) runs agents sequentially within the same HTTP request cycle (simulated async execution)
- All agent actions are logged to `pipeline_events` table for full auditability

### Human-in-the-Loop Gate
- The `pending_approval` status blocks automatic progression
- Frontend surfaces all `pending_approval` items prominently in the dashboard and pipeline board
- `POST /api/content/:id/approve` and `POST /api/content/:id/reject` are the only ways to advance past this gate
- Both require a `reviewerNote` field for accountability

---

## Error Handling Logic

| Failure Type | Agent Behavior | User Impact |
|---|---|---|
| Compliance score < 60 | Legal Agent sets `rejected` status, creates compliance flags | User sees rejection with specific flags to fix |
| Brand terminology violation | Brand Agent creates `ComplianceFlag` (severity: high), blocks pipeline | Compliance monitor shows actionable flags |
| Localization failure | Localization Agent logs error event, sets `localizedVersions: 0`, continues | Content proceeds with source language only |
| Distribution failure | Distribution Agent logs failure event, status reverts to `approved` | User can retry publish; failure logged for ops team |
| Validation error | API returns 400 with Zod error details | Frontend surfaces field-level validation feedback |
| Database error | Express 5 auto-forwards to error middleware; 500 returned | Structured pino error log with request ID for tracing |

---

## Technology Decisions

| Decision | Choice | Rationale |
|---|---|---|
| API contract | OpenAPI 3.1 first | Single source of truth; auto-generates types, hooks, and validation |
| Backend framework | Express 5 | Async error auto-forwarding; stable, well-understood |
| Validation | Zod (generated) | Type-safe request/response validation; matches OpenAPI contract exactly |
| ORM | Drizzle ORM | Type-safe, lightweight; pairs well with Zod for schema reuse |
| Frontend state | TanStack Query | Cache invalidation, background refetch, loading/error states out of box |
| Logging | pino + pino-http | Structured JSON in production; request correlation via req.log |
| Pipeline execution | Synchronous in-process (simulated) | Demo-appropriate; production would use a job queue (BullMQ/Temporal) |

---

## Production Scaling Considerations

- **Agent execution**: Replace synchronous in-process pipeline with BullMQ job queues or Temporal workflows for true async, retriable agent execution
- **LLM integration**: Plug Anthropic/OpenAI API calls into each agent stage (currently simulated with deterministic scoring)
- **Audit trail**: `pipeline_events` table provides full chain-of-custody logging — export to SIEM/compliance tools
- **Multi-tenancy**: Add `organizationId` foreign key to all tables; scope all queries accordingly
- **Rate limiting**: Add per-org rate limits on pipeline submissions to prevent LLM cost spikes
