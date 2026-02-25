### Foundation & Types Setup (Phase 1)
- Initialized split directory structure for `server/` and `client/`.
- Established shared type definitions in `shared/types/index.ts`.
- Configured TypeScript path aliases (`@shared/*`) for both client and server to enable seamless type sharing.
- Setup Vitest with separate configurations for Node (server) and jsdom (client).
- Implemented core interfaces: Message, Conversation, User, AIProvider.
- Documented authentication token refresh strategy using Axios interceptors.
### Backend Setup & Database (Phase 2)
- Initialized Express with TypeScript.
- Configured Prisma with a 3-tier schema (User, Conversation, Message).
- Implemented environment variable validation using Zod.
- Encountered and resolved Prisma 7 configuration issue: moved DATABASE_URL from schema.prisma to prisma.config.ts.
- Successfully ran prisma generate.
- Setup CORS with `CLIENT_URL` from environment variables.
- Implemented global error handling middleware in `server/src/middlewares/errorHandler.ts`.
- Configured `morgan` for request logging.
- Added health check endpoint at `GET /api/health`.
- Enforced `import type` for Express types due to `verbatimModuleSyntax: true` in `tsconfig.json`.

## Verification of Phase 4
- Date: 2026-02-24
- Status: Phase 4 (Authentication Logic) was correctly implemented.
- Reason for previous confusion: The codebase is not yet committed to git (empty repo), so `git diff --stat` showed no changes between HEAD and working tree because there are no commits.
- Verified files:
  - `/mnt/d/project/ai-chatbot-assistant/server/src/controllers/auth.ts` exists and contains register, login, refresh, and logout logic.
  - `/mnt/d/project/ai-chatbot-assistant/server/src/utils/jwt.ts` exists and contains JWT signing and verification logic.
## AI Provider & Streaming Patterns
- Implemented Strategy pattern for AI providers to allow easy swapping (e.g., OpenAI in the future).
- Used Server-Sent Events (SSE) for real-time chat streaming.
- Managed context window by sliding (keeping last 10 messages) in GeminiAdapter.
- Handled client disconnects using AbortController tied to the request 'close' event.
- Used verbatimModuleSyntax-safe imports (type-only imports for interfaces/types).
## Next.js & Auth Pages Setup
- Implemented Next.js 15 App Router in `client/`.
- Configured Tailwind CSS with custom content paths.
- Set up Axios instance with silent refresh interceptors.
- Created Login and Register pages with Tailwind styling and Lucide icons.
- Use `withCredentials: true` in `EventSource` to ensure session cookies are sent for SSE streams.
- SSE stream in the browser can be easily handled with the native `EventSource` API if custom headers are not required.
- Truncate titles to 50 characters for clean UI in the sidebar.
