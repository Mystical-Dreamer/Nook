# Project Context

## Product Vision

A premium personal productivity app that helps users decide, plan, and complete meaningful work. It should feel calm, fast, tactile, and intentional—not like a basic CRUD checklist.

## Final Tech Stack

- Next.js, React, TypeScript
- Tailwind CSS with semantic design tokens
- Radix UI primitives and Framer Motion
- Supabase: Postgres, Auth, Row Level Security, Realtime
- Drizzle ORM and Zod
- TanStack Query and Zustand
- date-fns or Luxon for timezone-aware date handling
- Vercel hosting; Sentry monitoring
- Vitest, React Testing Library, and Playwright

## Folder Structure

```text
src/
  app/(app)/{today,projects,upcoming,goals,settings}/
  app/api/
  components/{ui,layout,tasks,projects,goals,dashboard}/
  features/{tasks,projects,goals,scheduling,focus}/
  lib/{db,auth,dates,analytics,utils}/
  stores/
  styles/{globals.css,tokens.css}
  types/
supabase/{migrations,seed.sql}/
tests/{unit,integration,e2e}/
```

## Core Features

- Today dashboard: greeting, date, daily focus, today's tasks, quick add
- Task capture, editing, completion, priorities, due dates, scheduling, reordering
- Projects and project task views
- Upcoming calendar/timeline and drag-to-reschedule
- Goals connected to projects and tasks
- Subtasks, notes, tags, recurring tasks, reminders
- Inbox, search, command palette, filters, saved views
- Focus mode, timer, weekly review, completion history
- Responsive design, realtime sync, offline-friendly optimistic updates

## Database Entities

- `profiles`: user preferences, timezone, display name
- `projects`: task containers, visual metadata, status, order
- `goals`: outcomes, target date, progress model, status
- `tasks`: title, notes, status, priority, due/scheduled dates, completion, order; links to user, project, and goal
- `task_steps`: ordered task checklist items
- `tags` and `task_tags`: user labels and task associations
- `recurrence_rules`: repeating task schedules
- `focus_sessions`: task-linked focus time
- `activity_log`: user-visible history and audit events

## Development Rules

- Build by feature; keep business logic out of pages and generic UI components.
- Every user-owned database record includes `user_id`, UUID identity, and timestamps.
- Enforce access with Supabase Row Level Security.
- Store timestamps in UTC; render in the user's timezone.
- Treat due dates and scheduled dates as separate concepts.
- Use optimistic updates with reliable rollback and undo for destructive actions.
- Prioritize keyboard access, touch parity, semantic HTML, contrast, and reduced-motion support.
- Motion must communicate state and remain fast, subtle, and interruptible.
- Design for responsive, low-latency use; profile large task lists and test critical flows end-to-end.
- Keep the UI minimal: progressive disclosure, clear hierarchy, and no distracting gamification.
