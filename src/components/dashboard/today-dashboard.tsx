"use client";

import { format } from "date-fns";
import { useMemo } from "react";
import { FocusCard } from "@/components/dashboard/focus-card";
import { TaskComposer } from "@/components/tasks/task-composer";
import { TaskList } from "@/components/tasks/task-list";
import { useTodayStore } from "@/stores/today-store";
import { useMounted } from "@/lib/utils/use-mounted";
import { useAuthStore } from "@/stores/auth-store";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function TodayDashboard() {
  const tasks = useTodayStore((state) => state.tasks);
  const taskCount = useMemo(() => tasks.filter((task) => !task.completed).length, [tasks]);
  const isHydrated = useTodayStore((state) => state.isHydrated);
  const mounted = useMounted();
  const currentUser = useAuthStore((s) => s.currentUser);
  if (!mounted || !isHydrated) return <div className="mx-auto max-w-3xl animate-pulse space-y-8 pb-20"><div className="space-y-3"><div className="h-4 w-36 rounded bg-[var(--surface-muted)]" /><div className="h-10 w-64 rounded bg-[var(--surface-muted)]" /></div><div className="h-40 rounded-[var(--radius-xl)] bg-[var(--surface-muted)]" /><div className="h-28 rounded-[var(--radius-lg)] bg-[var(--surface-muted)]" /></div>;
  return <div className="mx-auto max-w-3xl pb-20"><header className="mb-10 sm:mb-12"><p className="text-sm font-medium text-[var(--muted-foreground)]">{format(new Date(), "EEEE, MMMM d")}</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">{greeting()}, {currentUser ?? "there"}.</h1><p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">Plan less stress. Create more progress.</p></header><FocusCard /><section aria-labelledby="tasks-heading" className="mt-10"><div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Your day</p><h2 id="tasks-heading" className="mt-1 text-xl font-semibold tracking-[-0.035em]">Today&apos;s tasks</h2></div>{taskCount > 0 && <p className="text-sm text-[var(--muted-foreground)]">{taskCount} remaining</p>}</div><TaskComposer /><div className="mt-4"><TaskList /></div></section></div>;
}
