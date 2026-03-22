# ContentOps AI

**Enterprise Content Operations Platform with Multi-Agent AI Pipeline**

ContentOps AI automates the full lifecycle of enterprise content: creation, compliance review, localization, and multi-channel distribution — with human-in-the-loop approval gates at key stages.

---

## Problem

Enterprise content teams spend 60–80% of their time on manual coordination: drafting, chasing legal reviews, managing translation vendors, and manually publishing to each channel. Content cycle times average 12–18 business days. Errors slip through. Brand voice drifts. Compliance risks go undetected until after publication.

## Solution

A multi-agent AI system that runs the full content lifecycle automatically, with humans only intervening at critical decision points:

- **Draft Agent** — AI-powered content generation from briefs and internal knowledge
- **Brand Review Agent** — Automated tone, terminology, and voice consistency checks
- **Legal Compliance Agent** — Regulatory and policy compliance scanning with a 0–100 score
- **Localization Agent** — Parallel translation into target languages
- **Distribution Agent** — Multi-channel publish (LinkedIn, Twitter, Email, Blog)

---

## Architecture

```
User/CMS → Draft Agent → Brand Review Agent → Legal Compliance Agent
                                                        ↓
                                              Human Approval Gate
                                                        ↓
                                           Localization Agent (parallel)
                                                        ↓
                                           Distribution Agent → Channels
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full system diagram and agent descriptions.

---

## Setup Instructions

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL database (or use Replit's built-in DB)

### 1. Clone the repository

```bash
git clone https://github.com/your-org/contentops-ai.git
cd contentops-ai
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Copy the example env file:

```bash
cp .env.example .env
```

Set the following variables:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/contentops
PORT=3000
NODE_ENV=development
```

### 4. Run database migrations

```bash
pnpm --filter @workspace/db run push
```

### 5. Start the development server

**API Server:**
```bash
pnpm --filter @workspace/api-server run dev
```

**Frontend:**
```bash
pnpm --filter @workspace/content-ops run dev
```

The app will be available at `http://localhost:3000`.

---

## Project Structure

```
contentops-ai/
├── artifacts/
│   ├── api-server/          # Express 5 API server
│   │   └── src/
│   │       ├── routes/      # API route handlers
│   │       └── lib/         # Pipeline orchestration logic
│   └── content-ops/         # React + Vite frontend
│       └── src/
│           └── pages/       # Dashboard, Pipeline, Compliance, etc.
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod validation schemas
│   └── db/                  # Drizzle ORM schema + DB connection
└── README.md
```

---

## Key Features

- **5-stage agent pipeline**: Draft → Brand Review → Legal Compliance → Localization → Distribution
- **Real-time pipeline event log**: Every agent action logged with success/fail status
- **Human approval gate**: Mandatory human review before final publication
- **Compliance scoring**: 0–100 score with flagging system for tone, terminology, regulatory, and brand issues
- **Multi-channel distribution**: LinkedIn, Twitter, Email, Blog
- **Content intelligence dashboard**: Cycle time analytics, throughput trends, status breakdowns
- **Brand governance monitor**: Active compliance flag tracking with severity levels

---

## Tech Stack

- **Frontend**: React 18, Vite, TanStack Query, Recharts, shadcn/ui, Tailwind CSS
- **Backend**: Express 5, TypeScript, Node.js 24
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (OpenAPI-generated schemas)
- **API Contract**: OpenAPI 3.1 with Orval codegen
- **Package Manager**: pnpm workspaces

---

## Development Commands

```bash
# Run full typecheck
pnpm run typecheck

# Run codegen after OpenAPI spec changes
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes
pnpm --filter @workspace/db run push

# Build for production
pnpm run build
```

---

## License

MIT
