# Master Build Prompt — **MentorArc** Dual-Portal Teaching Platform

> **Quick Swap:** Before pasting this prompt, replace **MentorArc** (and `mentorarc.io`) with your preferred brand name, or keep **MentorArc** as-is. Everything else is configured through a single `BRAND_CONFIG` object so rebranding later takes one edit.

---

## 1. Role, Objective & Tech Stack

Act as a senior frontend architect and product designer. Build **MentorArc**, a production-ready, ultra-fast, responsive dual-portal online teaching platform designed for independent tutors and academic teams.

### Required Tech Stack
- **Framework:** Next.js (App Router, React 18/19, TypeScript) — *or output a single self-contained `App.jsx` / `App.tsx` file when running in a single-file sandbox.*
- **Styling:** Tailwind CSS paired with a **Liquid Fluid** design aesthetic:
  - Frosted-glass headers, dropdowns, modals, and drawers (`backdrop-blur-md`, soft hairline borders, subtle inner highlights).
  - Fluid responsive typography via `clamp()`.
  - GPU-accelerated transitions (`transform`, `opacity`) honoring `prefers-reduced-motion`.
  - Soft ambient surface contrast (`#EEF2F6` login canvas, `#F8FAFC` workspace, crisp white elevated cards).
- **Icons:** `lucide-react` (clean single-line import).
- **Performance Targets:** Zero heavy runtime charting libraries (use lightweight inline SVG / CSS bars & sparklines), memoized filters/sorting, lazy-loaded modals/drawers, `tabular-nums` on every date, count, ID, and currency value, and no layout shift on viewport resize.

---

## 2. Visual Identity & Centralized `BRAND_CONFIG`

Define a single `BRAND_CONFIG` constant at the top of the app holding:
- **Brand Name:** `MentorArc`
- **Tagline:** `Teach globally. Manage effortlessly.`
- **Support Contact:** `support@mentorarc.io`, `+1 (800) 555-0194`, WhatsApp `+1 (470) 555-0182`
- **Copyright:** `© 2026 MentorArc Inc. All rights reserved.`
- **Default Teacher Profile:** Configurable name, short handle, initials avatar, role (`Senior Educator`), primary timezone (`IST (UTC+5:30)`), and mock email.
- **Custom Logo Component (`MentorArcLogo`):** Minimal geometric SVG mark (an open arc/book crest in coral-crimson `#E61E2A` paired with sharp charcoal `#0F172A` wordmark) with `sm`, `md`, and `lg` variants.

### Color Tokens (CSS Variables / Tailwind Theme)
- **Primary Action (Coral-Rose):** `#EE4D62` (hover `#DF3B51`)
- **Accent / Links (Royal Blue):** `#1A84E6`
- **Brand Crest / Active Rule (Crimson):** `#E61E2A`
- **Info / Empty Banner (Teal):** `#0D94B0`
- **Dark Footer Surface:** `#1E1F22`
- **Canvas Surfaces:** `#EEF2F6` (Auth), `#F8FAFC` (Workspace), `#FFFFFF` (Cards/Drawers)
- **Semantic Statuses:** Emerald (Accepted/Confirmed/Submitted), Amber (Open/Pending/Scheduled), Rose (Rejected/Declined/Overdue).

---

## 3. Core Architecture: Three Seamless Modes

The app switches smoothly between three modes with zero page flicker:
1. **`login` (Default Entry / Home Page)**
2. **`tms` (Teacher Management System — Main Authenticated Workspace)**
3. **`hub` (Teacher Resource Hub — Curriculum, Policies & Release Notes)**

---

## 4. Detailed Functional Spec (Existing Core Parity)

### A. Home / Teacher Login Page (`login`)
- **Desktop Split-Screen Grid:** `55%` left pale slate-blue panel (`#EEF2F6`) / `45%` right coral-crimson hero panel (stacks cleanly on tablet/mobile).
- **Left Panel:**
  - Subtle top-left `Quick Demo Login ->` shortcut for instant exploration.
  - Elevated rounded white card (`rounded-2xl`, soft shadow) containing:
    - `MentorArcLogo` (`lg`) and subtitle: *"Sign in to your educator dashboard"*.
    - Material-style **notched floating label** inputs for `Email ID` and `Password` (with show/hide eye toggle).
    - Inline client-side validation plus a clickable *"Autofill demo teacher credentials"* link when validation triggers.
    - Right-aligned `Forgot Password?` trigger opening a frosted-glass password reset modal with email confirmation state.
    - Primary coral-rose `Login` button with animated loading spinner transitioning into the TMS.
- **Right Panel:**
  - Full-bleed atmospheric inline SVG illustration depicting a live multi-participant video teaching laptop session.
  - Translucent coral-to-deep-crimson gradient overlay (`#E57266` -> `#9B3532`), soft floating bokeh circles, and a bottom-right radial halftone dot-matrix fade.
  - Headline: *"Welcome to a world-class teaching platform."* with 4 crisp bullet points on teaching globally, going live in one click, managing assignments, and tracking learner growth.
- **Bottom Footer:** Centered copyright notice straddling the split seam on desktop.

### B. TMS Workspace (`tms`) — Shell & Navigation
- **Sticky Glass Top Header:**
  - Mobile menu button, `MentorArcLogo` (routes to default view).
  - Global **`Student Connect`** pill button (opens slide-over messaging drawer with unread badge).
  - **`Resource Hub`** switcher pill (jumps to `hub`).
  - **Teacher Profile Dropdown:** Initials avatar, full name, role -> links to *Resource Hub*, *Availability & Settings*, and *Sign Out* (returns to `login`).
- **Collapsible Sidebar (`72px` collapsed <-> `256px` expanded on desktop; slide-over drawer on mobile):**
  - `Dashboard`
  - `Teacher Activity` *(expandable)*: `Resource Management`, `PTM`, **`Homework & Grading`** *(new)*
  - `Teacher Acceptance` *(expandable)*: `Demo Requests`, `Lectures Acceptance` *(default view)*, **`Availability & Leave`** *(new)*
  - `Tutor Connect`
  - `AI Tools`
  - `Virtual AI Tutor`

### C. Core TMS Views (Preserving All Original Capabilities)
1. **Lectures Acceptance (Default View):**
   - Breadcrumb (`Teacher Acceptance > Lecture Acceptance`) + title.
   - Filters: `Subject`, `Responded by`, `Month`, and live `Student name/ID` search.
   - Tabbed card (`All requests`, `Open`, `Accepted`, `Rejected`) with live counts and active bottom accent bar.
   - Wide desktop table (`Student`, `Course name`, `Subject`, `Start date`, `End date`, `Preferred timings with days & occurrence`, `Failed classes count`, `Total classes`, `Request type` badge, `view Slots` link) + responsive mobile cards.
   - **`view Slots` Slide-Over Drawer:** Individual session rows, status badges, and `Accept` / `Reject` actions updating counts and status immediately.
2. **Resource Management:**
   - Action bar with `Show Sample Data / Empty State` toggle and `+ Request Resource` modal (title, course, type, source, subject, chapter, grade).
   - 9-column table (`Course Name`, `RESOURCE TITLE`, `TYPE`, `SOURCE`, `SUBJECT`, `CHAPTER`, `GRADE`, `REQUESTED DATE`, `ACTIONS`) with delete control and signature full-width `#0D94B0` **`No data found`** banner when empty.
3. **PTM (Parent-Teacher Meetings):**
   - Clear/Load Sample Rows toggle.
   - Multi-filter toolbar: `Request status`, `Meeting status`, `Feedback status`, `Date range`, `Student search`, `Requested by`, and working **client-side CSV Download Report** button.
   - Tabbed 14-column horizontally scrollable table (`All requests`, `Request raised by Counsellor`, `Request by parents`) + pagination controls (`Items per page`, First / Previous / page / Next / Last).
4. **Demo Requests:**
   - 3 interactive KPI/tab cards (`Open Demos`, `Accepted Demos`, `Declined Demos`) with counts and active underline.
   - Date selector + *"Last updated at..."* timestamp, animated `Refresh` button, and sample data toggle.
   - Custom flat vector empty-state illustration when no demos exist; responsive demo cards when populated.
5. **Tutor Connect:** Live classroom room cards with `Join Classroom` feedback actions.
6. **AI Tools:** Grid of educator utilities that launch straight into the Virtual AI Tutor in the chosen mode.
7. **Virtual AI Tutor:** Clean chat UI producing structured teaching blueprints, quizzes, and lesson outlines.
8. **Student Connect Slide-Over Drawer:** Student thread switcher pills, chat bubbles with timestamps, and live message composer.

### D. Teacher Resource Hub (`hub`)
- **Top Utility Strip:** Support email, phone, greeting (`Hi, [Teacher]`), and `Sign Out`.
- **Sticky Glass Navbar:** Logo, nav items (`Home`, `Announcements`, `Resources v` dropdown, `Policies`, `FAQ`, `Blog`), and coral-rose `Back to TMS ->` pill.
- **Bordered Expandable Accordion Stack** with crimson (`#E61E2A`) bottom border when open:
  1. `Curriculum` — 5-column region grid (US, Australia, Singapore, Canada, English - Common, ME - CBSE I–VIII, ME - CBSE XI–XII, UK, New Zealand) opening a syllabus preview + download modal.
  2. `Links to the official curriculum websites` — 5-column grid with external redirect toast feedback.
  3. `Reference Books/Resources` — Subject-grouped textbook cards.
  4. `Document on Curriculum Relevant Test` — Exam blueprint cards.
- **Editorial Announcements & Links:** Topics list, highlighted red Lesson Plans link, and 5-star **Content Feedback Modal**.
- **Academic Content Release Notes:** Regional links (`AUS`, `UK`, `USA`, `Test Prep`) opening release note modals.
- **Dark `#1E1F22` 4-Column Footer:** Support Numbers (Parent helpdesk), Important Links, Contact Us, Various Portals (`Student Portal`, `Teacher Portal - TMS`, `Whiteboard`), and *"Last Updated"* stamp.

---

## 5. New Features to Integrate (Value-Add Upgrades)

Build these new capabilities seamlessly into the same UI shell so they feel native, not bolted on:

### 1. Global Productivity Layer (Header + Shortcuts)
- **Command Palette (`Cmd+K` / `Ctrl+K`):** Spotlight-style frosted search modal to jump instantly to any view, student, lecture request, curriculum region, or trigger quick actions (e.g., *"Request Resource"*, *"Export PTM CSV"*, *"Switch to Hub"*).
- **Notification Center Popover:** Bell icon in the header with unread badge listing demo assignments, PTM confirmations, homework submissions, and resource approvals — with `Mark all read` and click-to-navigate.
- **Global Timezone Switcher:** Compact dropdown (`IST`, `EST`, `PST`, `GMT`, `AEST`) in the top header that dynamically recalculates and displays every class time and PTM timestamp across the app (showing original student timezone tooltip on hover).

### 2. Upgraded Teacher Dashboard
- **"Next Live Class" Hero Countdown Banner:** Displays the upcoming confirmed session with student name, topic, live countdown badge (`Starts in 18m`), quick prep checklist toggle, and `Go Live` button.
- **Earnings & Payout Summary Card:** Monthly earnings total, billable hours completed vs. scheduled target, next payout date, and a clean inline-SVG 6-month bar sparkline.
- **Weekly Class Load Mini-Chart:** Lightweight CSS/SVG daily bar distribution (`Mon–Sun`) highlighting peak teaching days.

### 3. Upgraded Lectures & Demo Workflows
- **Calendar Export (`.ics`) & Reschedule Proposal:** Inside the `view Slots` drawer, add `Add to Calendar (.ics)` (real client-side `.ics` download) and `Propose New Time` (inline date/time picker submitting a reschedule note).
- **Attendance & Class Notes Modal:** Each confirmed slot gets a `Mark Attendance` action (`Present`, `Late`, `Absent`), session summary textarea, and one-click `Copy Summary for Parent`.
- **Pre-Demo Student Briefs & Accept/Decline Actions:** Demo cards display grade, learning goal tags, preferred pace, and live `Accept Demo` / `Decline` buttons that move the card between KPI tabs immediately.

### 4. New Module: Homework & Assignments Hub (`Teacher Activity -> Homework`)
- Summary pills (`Assigned`, `Submitted`, `Graded`, `Overdue`).
- `+ Assign Homework` modal (student/course selector, title, due date, attachment label, instructions).
- Interactive table/cards with a **Grading Drawer** (score slider `0–100`, feedback note, `Return Graded Work` button that updates status live and shows a toast).

### 5. New Module: Availability & Leave Manager (`Teacher Acceptance -> Availability`)
- Interactive **7-day × hourly slot matrix** where teachers click cells to toggle available/blocked teaching blocks.
- Controls for **buffer time between classes** (`0 / 10 / 15 min`), **max daily classes**, and a **Time Off / Block Dates** list allowing teachers to add or remove vacation windows.
- `Copy Monday to Weekdays` shortcut and `Save Preferences` confirmation toast.

### 6. Upgraded PTM & Resource Management
- **AI PTM Prep Summary & In-Row Feedback Drawer:** Clicking a PTM row opens a drawer to submit structured `Teacher Feedback` (strengths, focus areas, action items) with a one-click `Auto-Draft with AI` button that generates talking points from the student's status.
- **Resource Approval Pipeline & Upload Zone:** Add a status pill pipeline (`Requested -> In Review -> Ready`), a simulated drag-and-drop file attachment zone inside `+ Request Resource`, and a `Preview` modal before download.

### 7. Upgraded AI Suite & Student Connect
- **Actionable AI Outputs:** In `Virtual AI Tutor`, add `Copy`, `Download (.md)`, and `Save as Resource` buttons to every AI response bubble (saving straight into the `Resource Management` table!).
- **Quick-Reply Chips & Student Mini-Profile:** Inside the `Student Connect` drawer, add one-click reply chips (*"Notes uploaded!"*, *"See you in 5 mins"*, *"Reschedule confirmed"*), an attachment picker stub, and a compact header showing the active student's course & next class time.

---

## 6. UX, Accessibility & Persistence Rules
- **Keyboard & Focus:** `Escape` closes the topmost open modal/drawer/dropdown. Outside clicks close dropdowns. Every icon-only button includes `aria-label`; accordions and menus expose `aria-expanded`.
- **Persistence:** Persist lightweight user changes (theme density, timezone, availability grid, added homework, saved resources, read notifications) in `localStorage` with a tiny safe `try/catch` wrapper and a subtle `Reset Demo Data` option in Account Settings.
- **Empty & Error States:** Always include intentional empty states with a clear next action button and smooth feedback toasts.

---

## 7. Deliverable Structure
- **If building a full Next.js project**, organize cleanly as:
  - `src/lib/brand.ts` (`BRAND_CONFIG` + theme tokens)
  - `src/lib/mock-data.ts` (typed interfaces & seed datasets)
  - `src/lib/utils.ts` (CSV export, `.ics` generator, timezone formatter)
  - `src/app/layout.tsx`, `src/app/login/page.tsx`, `src/app/(tms)/...`, `src/app/hub/page.tsx`
  - `src/components/shell/*` (GlassHeader, CollapsibleSidebar, CommandPalette, NotificationPopover, StudentConnectDrawer)
  - `src/components/brand/*` (MentorArcLogo, HeroIllustrations)
- **If building a single-file interactive prototype**, output one clean, self-contained `App.tsx` (or `App.jsx`) with zero external runtime dependencies beyond `react` and `lucide-react`.

---

## Optional Add-On Prompt (Upgrade My Existing `App.jsx` In-Place)

If you prefer **not** to rebuild from scratch and want to upgrade your existing `App.jsx` artifact directly, paste this short prompt:

> Update my existing `App.jsx` teaching platform while keeping all current layouts, colors, and working flows intact:
> 1. Rebrand the app via `BRAND_CONFIG` from `turito` to **MentorArc** (`support@mentorarc.io`) and update the logo SVG mark.
> 2. Add a global **Command Palette** (`Cmd+K` / `Ctrl+K`), a header **Notification Bell popover** with unread count, and a live **Timezone Switcher** (`IST`, `EST`, `PST`, `GMT`, `AEST`) that converts lecture and PTM times across the UI.
> 3. Upgrade the **Dashboard** with a *"Next Live Class"* countdown banner (`Go Live` action) and an **Earnings & Payouts** card with a pure-SVG monthly bar chart.
> 4. Add **`Homework & Grading`** under *Teacher Activity* (create homework modal + grading drawer) and **`Availability & Leave`** under *Teacher Acceptance* (interactive weekly time-slot grid + blocked dates).
> 5. Upgrade **`view Slots`** with real `.ics` calendar export, `Propose New Time`, and `Mark Attendance` controls; add **Accept / Decline** actions on Demo cards; add **AI Feedback Drafting** on PTM rows; and add **`Save as Resource`** buttons on Virtual AI Tutor responses so generated outlines land directly inside Resource Management.
> 6. Persist created items, availability, timezone, and read notifications in `localStorage`, keeping the app in a single `App.jsx` file with smooth responsive Tailwind styling.