# MentorArc Backend Workspace

This folder is reserved for your custom backend server (e.g. **Express**, **Fastify**, **NestJS**, **Python/FastAPI**, or **Go**).

## How to Connect Your Backend to the Frontend

1. Build your backend server inside `backend/` (for example on `http://localhost:4000/api`) implementing the REST endpoints documented in [`API_CONTRACT.md`](./API_CONTRACT.md).
2. Enable CORS for `http://localhost:3000`.
3. Create `.env.local` in the project root (`f:\Tutor\.env.local`) from `.env.example`:
   ```env
   NEXT_PUBLIC_DATA_SOURCE=api
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   ```
4. Restart `npm run dev` — the frontend automatically switches from `src/services/adapters/mock/mock-services.ts` to `src/services/adapters/http/http-services.ts` with **zero UI code changes**.

> Note: Next.js only compiles code inside `src/`, so placing your backend here in `backend/` keeps server dependencies, databases, ORMs, and environment secrets cleanly isolated from the frontend bundle.
