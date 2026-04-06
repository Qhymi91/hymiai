# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe React components in natural language via a chat interface, and the app uses Claude AI to generate and render them in real time.

## Commands

```bash
npm run setup       # First-time setup: install deps, generate Prisma client, run migrations
npm run dev         # Start dev server with Turbopack
npm run build       # Production build
npm run lint        # Run ESLint
npm run test        # Run all tests with Vitest
npm run db:reset    # Reset SQLite database (destructive)
```

To run a single test file:
```bash
npx vitest run src/lib/__tests__/file-system.test.ts
```

## Architecture

### Request Flow

1. User types in **ChatInterface** → sent to `/api/chat` (streaming endpoint)
2. API route uses `lib/provider.ts` to select Anthropic Claude or a mock provider
3. Claude receives a system prompt (`lib/prompts/generation.tsx`) and can call two tools:
   - `str_replace_editor` (`lib/tools/str-replace.ts`) — create/view/edit files
   - `file_manager` (`lib/tools/file-manager.ts`) — rename/delete files
4. Tool calls mutate the **FileSystemContext** (in-memory virtual FS, never written to disk)
5. **PreviewFrame** watches FileSystem changes, Babel-transforms `/App.jsx` in an iframe, and renders the live preview

### Key Contexts

- **`lib/contexts/chat-context.tsx`** — manages message history, streams AI responses, calls tools
- **`lib/contexts/file-system-context.tsx`** — wraps `VirtualFileSystem` class from `lib/file-system.ts`; all component files live here

### Data Persistence (authenticated users only)

- Projects are stored in SQLite via Prisma (`prisma/schema.prisma`)
- `Project.messages` and `Project.data` are JSON-serialized strings (chat history + virtual FS snapshot)
- Server actions in `src/actions/` handle CRUD; auth is JWT via HTTP-only cookie (7-day expiry, `lib/auth.ts`)
- Anonymous users can use the app without logging in; their work is tracked via `lib/anon-work-tracker.ts`

### Preview Rendering

`components/preview/PreviewFrame.tsx` renders components by:
1. Reading `/App.jsx` from the virtual FS
2. Compiling JSX in-browser with Babel standalone
3. Injecting an import map for module resolution
4. Running inside an isolated iframe

### Environment

Requires `ANTHROPIC_API_KEY` in `.env`. If absent, the mock provider (`lib/provider.ts`) returns static placeholder code.

### Path Alias

`@/*` maps to `./src/*` (configured in `tsconfig.json`).

### UI Components

Shadcn UI (style: "new-york") with Radix UI primitives lives in `src/components/ui/`. Monaco Editor powers the code editor pane. The main layout is a resizable split pane: Chat (left) | Code Editor + Preview tabs (right).
