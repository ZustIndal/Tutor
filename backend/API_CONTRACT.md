# Backend REST API Contract

All frontend requests are sent via `src/services/adapters/http/http-services.ts` using `Authorization: Bearer <token>` when authenticated.

## Auth
- `POST /auth/login` — Body: `{ email, password }` → Returns `{ token, teacher }`
- `POST /auth/demo` — Body: `{ role }` (`"tutor" | "student" | "parent" | "admin"`) → Returns `{ token, teacher }`
- `POST /auth/register` — Body: `RegisterAccountPayload` → Returns `{ account, requiresApproval }`
- `POST /auth/logout` — Invalidates session
- `POST /auth/forgot-password` — Body: `{ email }` → Returns `{ dispatched: boolean }`

## Lectures Acceptance
- `GET /lectures` → Returns `LectureRequest[]`
- `PATCH /lectures/:lectureId/slots/:slotId/status` — Body: `{ status }` → Returns updated `LectureRequest`
- `POST /lectures/:lectureId/slots/:slotId/reschedule` — Body: `{ proposedDate, proposedTimeIST, note }` → Returns updated `LectureRequest`
- `POST /lectures/:lectureId/slots/:slotId/attendance` — Body: `{ attendance, summary }` → Returns updated `LectureRequest`

## Resource Management
- `GET /resources` → Returns `ResourceItem[]`
- `POST /resources` — Body: `CreateResourcePayload` → Returns created `ResourceItem`
- `DELETE /resources/:id` → `204 No Content`
- `PATCH /resources/:id/advance` → Returns updated `ResourceItem`

## Parent-Teacher Meetings (PTM)
- `GET /ptm` → Returns `PtmRecord[]`
- `POST /ptm` — Body: `CreatePtmRequestPayload` → Returns created `PtmRecord`
- `POST /ptm/:id/feedback` — Body: `{ feedback, rating }` → Returns updated `PtmRecord`

## Demo Requests
- `GET /demos` → Returns `DemoRequest[]`
- `POST /demos` — Body: `CreateDemoRequestPayload` → Returns created `DemoRequest`
- `PATCH /demos/:id/status` — Body: `{ status }` → Returns updated `DemoRequest`

## Homework & Grading
- `GET /homework` → Returns `HomeworkItem[]`
- `POST /homework` — Body: `CreateHomeworkPayload` → Returns created `HomeworkItem`
- `POST /homework/:id/submit` — Body: `{ submissionSummary }` → Returns updated `HomeworkItem`
- `PATCH /homework/:id/grade` — Body: `{ score, feedbackNote }` → Returns updated `HomeworkItem`

## Availability & Leave
- `GET /availability` → Returns `AvailabilityState`
- `PUT /availability` — Body: `AvailabilityState` → Returns `AvailabilityState`

## Student Connect Messaging
- `GET /messaging/threads` → Returns `StudentThread[]`
- `POST /messaging/threads/:threadId/messages` — Body: `{ text, attachment? }` → Returns updated `StudentThread`
- `POST /messaging/threads/:threadId/read` → Marks thread unread count as `0`

## Notifications
- `GET /notifications` → Returns `NotificationItem[]`
- `PATCH /notifications/:id/read` → Marks single notification read
- `POST /notifications/read-all` → Marks all notifications read

## Admin & Governance
- `GET /admin/accounts` → Returns `RegisteredAccount[]`
- `PATCH /admin/tutors/:accountId/approve` → Approves pending tutor and returns `RegisteredAccount`
- `PATCH /admin/tutors/:accountId/reject` → Declines pending tutor and returns `RegisteredAccount`
