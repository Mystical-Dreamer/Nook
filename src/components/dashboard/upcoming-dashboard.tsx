"use client";

import { format, isToday, isTomorrow, parseISO } from "date-fns";
import { useMemo } from "react";
import { TaskRow } from "@/components/tasks/task-row";
import { useTodayStore } from "@/stores/today-store";
import { useMounted } from "@/lib/utils/use-mounted";

export function UpcomingDashboard() {
  const allTasks = useTodayStore((state) => state.tasks);
  const isHydrated = useTodayStore((state) => state.isHydrated);
  const grouped = useMemo(() => allTasks.filter((task) => task.scheduledDate || task.dueDate).toSorted((a, b) => (a.scheduledDate ?? a.dueDate ?? "").localeCompare(b.scheduledDate ?? b.dueDate ?? "")).reduce<Record<string, typeof allTasks>>((groups, task) => { const date = task.scheduledDate ?? task.dueDate as string; (groups[date] ??= []).push(task); return groups; }, {}), [allTasks]);
  const mounted = useMounted();
  if (!mounted || !isHydrated) return <div className="mx-auto max-w-3xl space-y-8 pb-20"><div className="h-20 w-64 animate-pulse rounded bg-[var(--surface-muted)]" /><div className="h-48 animate-pulse rounded-[var(--radius-xl)] bg-[var(--surface-muted)]" /></div>;
  return <div className="mx-auto max-w-3xl pb-20"><header className="mb-10"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Planning</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Upcoming</h1><p className="mt-3 text-sm text-[var(--muted-foreground)]">A gentle view of what&apos;s ahead.</p></header>{Object.keys(grouped).length === 0 ? <div className="grid min-h-64 place-items-center rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] p-8 text-center"><div><p className="font-semibold">Nothing planned yet.</p><p className="mt-2 text-sm text-[var(--muted-foreground)]">Give a task a date and it will appear here.</p></div></div> : <div className="space-y-9">{Object.entries(grouped).map(([date, dateTasks]) => { const parsed = parseISO(date); const label = isToday(parsed) ? "Today" : isTomorrow(parsed) ? "Tomorrow" : format(parsed, "EEEE, MMMM d"); return <section key={date}><div className="mb-3 flex items-center gap-3"><h2 className="text-sm font-semibold">{label}</h2><span className="h-px flex-1 bg-[var(--border)]" /><span className="text-xs text-[var(--muted-foreground)]">{dateTasks.length}</span></div><ul className="border-y border-[var(--border)]">{dateTasks.map((task) => <TaskRow key={task.id} task={task} />)}</ul></section>; })}</div>}</div>;
}
