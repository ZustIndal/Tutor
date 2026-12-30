# MentorArc — Multi-Role Online Teaching Platform

Built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Lucide Icons**.

## Running Locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Production build check
npm run typecheck
```

---

## Clean Scalable Architecture (Frontend + Backend Ready)

```text
├── backend/                     # Isolated folder for your future backend server (Express/Fastify/NestJS/FastAPI)
│   ├── README.md                # Connection guide
│   └── API_CONTRACT.md          # Exact REST endpoints & JSON payloads expected by the frontend
│
├── .env.example                 # Toggle NEXT_PUBLIC_DATA_SOURCE=mock | api
│
└── src/
    ├── config/
    │   └── env.ts               # API_CONFIG (dataSource mode, apiBaseUrl, timeoutMs)
    │
    ├── services/                # Backend abstraction layer (swap mock <-> HTTP REST via 1 env var)
    │   ├── index.ts             # Exports `services` selected from API_CONFIG.dataSource
    │   ├── http/api-client.ts   # Typed fetch client with auth Bearer token & timeout support
    │   ├── contracts/           # TypeScript interfaces (auth.contract.ts, tms.contract.ts)
    │   └── adapters/
    │       ├── mock/            # Local in-browser mock implementation
    │       └── http/            # REST API implementation targeting your backend
    │
    ├── app/                     # Next.js App Router (thin route entrypoints: /login, /register, /classroom, /admin, /student, /parent, /lectures, ...)
    ├── modules/                 # Feature UI modules (auth, admin, classroom, student, parent, dashboard, lectures, resources, ptm, homework, demos, availability, ai, hub)
    ├── components/
    │   ├── brand/               # MentorArcLogo, HeroIllustrations
    │   ├── providers/           # Split ToastProvider, OverlayProvider, and PlatformProvider (prevents unnecessary re-renders)
    │   ├── shell/               # GlassHeader, RolePortalLayout, CollapsibleSidebar, LazyOverlays, CommandPalette, NotificationPopover, StudentConnectDrawer, AccountSettingsModal
    │   └── ui/                  # StatusBadge, ModalDialog, SlideDrawer, PageHeader, TimezoneValue, ToastContainer
    ├── data/                    # Seed datasets separated by feature (accounts.data.ts, lectures.data.ts, ...)
    ├── types/                   # Domain TypeScript interfaces (roles.ts, tms.ts, messaging.ts, hub.ts)
    └── lib/                     # brand.ts (BRAND_CONFIG), utils.ts (CSV, .ics, timezone math), navigation.ts (ROLE_PORTAL_META)
```

---

## Connecting Your Own Backend in `backend/`

1. Put your backend code in `backend/` (isolated from Next.js bundling).
2. Implement the endpoints in [backend/API_CONTRACT.md](backend/API_CONTRACT.md).
3. Copy `.env.example` to `.env.local` and set:
   ```env
   NEXT_PUBLIC_DATA_SOURCE=api
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   ```
4. No UI components or pages need to change — everything routes through `src/services/index.ts`.

---

## Quick "Where Do I Edit...?" Guide

| What you want to change | File to open |
| --- | --- |
| **Switch between Mock & Backend API** | `.env.local` (`NEXT_PUBLIC_DATA_SOURCE`) & `src/config/env.ts` |
| **Add/modify API endpoints or headers** | `src/services/adapters/http/http-services.ts` & `src/services/http/api-client.ts` |
| **Brand name, logo colors, support email, demo login credentials** | `src/lib/brand.ts` |
| **Logo SVG mark or hero/empty-state illustrations** | `src/components/brand/MentorArcLogo.tsx`, `HeroIllustrations.tsx` |
| **Top header, timezone switcher, command palette, or sidebar links** | `src/components/shell/*` & `src/lib/navigation.ts` |
| **Seed data for Lectures, PTMs, Homework, Demos, Hub, etc.** | `src/data/<module>.data.ts` |
| **Any Data Table, Mobile Card, Modal, or Slide-Over Drawer** | `src/modules/<module>/<SpecificComponent>.tsx` |
| **Registration & Multi-Role Login UI** | `src/modules/auth/RegisterView.tsx` & `LoginView.tsx` |
| **Admin Governance (Tutor Approvals, Resource Review, Directory)** | `src/modules/admin/*` (`/admin`) |
| **Student Learning Portal (Classes, Submit Homework, Study Library)** | `src/modules/student/*` (`/student`) |
| **Secure Live Classroom (Video/Audio, Synced Whiteboard, Waiting Room)** | `src/modules/classroom/*` (`/classroom` & `/tutor-connect`) |
| **Parent Portal (Child Progress, Request PTM, Book Trial Demo)** | `src/modules/parent/*` (`/parent`) |
| **Virtual AI Tutor response templates (or plug in Gemini API)** | `src/modules/ai/ai-response-generator.ts` |
