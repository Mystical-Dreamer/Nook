# Nook

Nook is a local-first personal productivity and task manager for the web and Android. It is designed as a calm, focused workspace for capturing tasks, planning work, and following through without a cloud account or backend service.

## Overview

Nook runs from a single Next.js codebase. The web app is statically exported, and the same export is packaged for Android with Capacitor.

Your workspace stays on the device: Nook has no server, API, database, cloud sync, or third-party authentication service.

## Features

- Create, edit, complete, restore, and delete tasks
- Set low, medium, or high priority
- Add dates, times, subtasks, and project assignments
- Keep a daily focus alongside your task list
- Organize work into projects with progress tracking
- Review dated work in Upcoming and Calendar views
- Use responsive desktop and mobile navigation
- Use quick actions with `Cmd/Ctrl + K` and quick task capture with `N`
- Undo task completion, task deletion, and project deletion from the in-app toast

## Screenshots and demo

<p align="center">
  <img src="./media/screenshots/nook-ui-1.jpeg" alt="Nook interface screenshot 1" width="30%" />
  <img src="./media/screenshots/nook-ui-2.jpeg" alt="Nook interface screenshot 2" width="30%" />
  <img src="./media/screenshots/nook-ui-3.jpeg" alt="Nook interface screenshot 3" width="30%" />
</p>

[Watch the Nook demo video](./media/demo/nook-demo.mp4)

## Tech stack

- Next.js 16, React 19, and TypeScript
- Tailwind CSS 4
- Zustand for local persisted state
- date-fns and react-day-picker for dates and calendar UI
- Radix UI and Framer Motion for interface primitives and motion
- Capacitor Android with Gradle for the Android wrapper

## Local-first architecture

Nook stores its workspace in browser/device `localStorage` through persisted Zustand stores:

- `nook-today` stores the daily focus, tasks, and projects.
- `nook-auth` stores local account records and the active session.

This means the app does not require a backend connection while it is in use. Clearing browser or app storage removes the local workspace, and data does not sync between devices.

> **Authentication note:** signup and login are local UI gates, not secure server-side authentication. Accounts and a simple local password hash are stored on the device, so this is not appropriate for protecting sensitive data or providing multi-user isolation.

## Run locally

Prerequisites:

- Node.js and npm

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create a production-ready static export with:

```bash
npm run build
```

The generated site is written to `out/`.

## Android

Nook’s Android wrapper loads the static export through Capacitor.

Prerequisites:

- Android SDK with API level 36
- JDK 21

Build and sync the web app, then create a debug APK:

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`.

On Windows, run `gradlew.bat assembleDebug` instead.

## Project structure

```text
src/
  app/                 # Today, Projects, Upcoming, and Calendar routes
  components/          # Layout, dashboard, task, project, auth, and UI components
  features/            # Shared task and project types
  stores/              # Local auth, workspace, and notification state
  lib/utils/           # Small shared utilities
android/               # Capacitor Android project
media/                 # README screenshots and demo video
public/                # Static web assets
```

## Available scripts

```bash
npm run dev     # Start the Next.js development server
npm run build   # Create the static export in out/
npm run lint    # Run ESLint
```
