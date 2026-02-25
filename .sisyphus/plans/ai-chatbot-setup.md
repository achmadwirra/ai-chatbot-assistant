# AI Chatbot Assistant - Implementation Plan

## Project Overview
Fullstack AI Chatbot (ChatGPT clone) with auth, chat history, and Gemini AI integration.

**Tech Stack:**
- **Frontend**: Next.js 14/15 (App Router), Tailwind CSS, Custom UI components
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL (via Windows host/WSL), Prisma ORM
- **AI**: Google Gemini API (Strategy Pattern ready for OpenAI)
- **Auth**: JWT + HttpOnly Cookies
- **Package Manager**: npm
- **Structure**: Simple Client/Server folders

---

## Phase 0: Pre-Work Validation (Crucial)
Before writing any application code, we must validate the environment.
- [x] Verify WSL to Windows PostgreSQL connectivity (`psql -h <host> -U postgres -c '\l'`).
- [x] Test Gemini API key via cURL to ensure it's active and working.
- [x] Initialize git repository in root directory.

## Phase 1: Foundation & Types
Establish the structure and shared contracts to avoid duplication.
- [x] Create `server/` and `client/` directories.
- [x] Initialize `package.json` and `tsconfig.json` in both directories.
- [x] Create `shared/types/` directory at the project root for shared interfaces.
- [x] Configure `tsconfig.json` in both client and server to use path aliases (`@shared/*`) pointing to the shared directory.
- [x] Define core TypeScript interfaces in `shared/types/` (Message, Conversation, User, AIProvider).
- [x] Setup Vitest in both `client/` (jsdom) and `server/` (node) with separate configurations.
- [x] Create `.env.example` in both directories.
- [x] Create `docs/auth-architecture.md` to document the token refresh strategy (Axios interceptor vs Next.js Route Handlers).

## Phase 2: Backend Setup & Database
Setup Express, Prisma, and robust environment validation.
- [x] Setup Express boilerplate with TypeScript.
- [x] Initialize Prisma in `server/` with PostgreSQL connection.
- [x] Design Prisma Schema (3-tier):
  - `User`: id, email, passwordHash.
  - `Conversation`: id, title, model, deletedAt, userId (FK).
  - `Message`: id, role (enum: USER/ASSISTANT/SYSTEM), content, tokenCount, conversationId (FK).
- [x] Create and run initial Prisma migration.
- [x] Implement strict environment variable validation using Zod at server startup.

## Phase 3: Core API & Security
Setup middleware, CORS, and basic routing.
- [x] Configure CORS in Express *first* (origin: CLIENT_URL, credentials: true) and verify it.
- [x] Setup global error handling middleware.
- [x] Setup request logging (e.g., morgan or pino).
- [x] Create health check endpoint.

## Phase 4: Authentication System
Implement secure, cookie-based authentication.
- [x] Decide and document token refresh strategy (will use Axios interceptors on client for simplicity if not using Route Handlers).
- [x] Implement JWT generation (15m access, 7d refresh).
- [x] Create `POST /auth/register` and `POST /auth/login` endpoints.
- [x] Create `POST /auth/refresh` endpoint.
- [x] Implement authentication middleware to protect routes.
- [x] Add rate limiting (`express-rate-limit`) to auth endpoints.

## Phase 5: AI Provider & Streaming
Implement the Strategy pattern and handle SSE properly.
- [x] Implement `AIProvider` interface using `AsyncGenerator<string>` and `AbortSignal`.
- [x] Create `GeminiAdapter` implementing the strategy.
- [x] Create `POST /api/chat/stream` endpoint using Server-Sent Events (SSE).
- [x] **Critical**: Wrap Gemini stream in `try/catch/finally` to handle mid-stream errors and send structured `error` SSE events.
- [x] Handle client disconnects (`req.on('close')`) to cancel the `AbortController`.
- [x] Implement context window sliding (keep last N messages, e.g., 10).

## Phase 6: Chat Features & Frontend MVP
Build the user interface and connect it to the backend.
- [x] Setup Next.js App Router with Tailwind CSS (no shadcn/ui).
- [x] Build Login / Register pages.
- [x] Build Main Chat UI (Sidebar for conversations, Main area for messages).
- [x] Implement API client (Axios) with auth interceptors to handle silent refresh.
- [x] Connect SSE stream to chat UI (render chunks as they arrive, handle structured error events).
- [x] Implement conversation CRUD (Create new chat, List past chats, Switch chats).
- [x] Automatically generate conversation title from the first message (truncate to 50 chars, no extra AI call).

## Phase 7: Test Coverage
Ensure the critical paths are covered.
- [x] Setup `DATABASE_URL_TEST` pointing to a separate test DB.
- [x] Write tests for Auth endpoints and token refresh logic.
- [x] Write tests for Message persistence.
- [x] Mock `AIProvider` in tests to ensure zero real API calls during testing.

## Phase 8: Polish & Refinement
- [x] Add loading states and skeleton UI.
- [x] Ensure responsive design (mobile sidebar toggle).
- [x] Final end-to-end manual testing.
