"use client";

import { useMemo } from "react";
import { format, isToday, isTomorrow, isYesterday, parseISO } from "date-fns";
import { AnimatePresence } from "framer-motion";
import { TaskRow } from "@/components/tasks/task-row";
import { useTodayStore } from "@/stores/today-store";
import type { Task, TaskPriority } from "@/features/tasks/types/task";

const priorityWeight: Record<TaskPriority, number> = { high: 1, medium: 2, low: 3 };

// Stable: computed once at module load, not inside useMemo on every render
const TODAY_STR = format(new Date(), "yyyy-MM-dd");

function getDateHeaderLabel(dateKey: string): string {
  try {
    const parsed = parseISO(dateKey);
    if (isToday(parsed)) return "Today";
    if (isTomorrow(parsed)) return "Tomorrow";
    if (isYesterday(parsed)) return "Yesterday";
    return format(parsed, "EEEE, MMMM d");
  } catch {
    return dateKey;
  }
}

// Narrow selectors — TaskList only re-renders when tasks array reference changes
const selectTasks = (s: ReturnType<typeof useTodayStore.getState>) => s.tasks;

export function TaskList({ projectId }: { projectId?: string } = {}) {
  const tasks = useTodayStore(selectTasks);

  const relevantTasks = useMemo(
    () => (projectId ? tasks.filter((t) => t.projectId === projectId) : tasks),
    [tasks, projectId],
  );

  const activeTasks = useMemo(
    () => relevantTasks.filter((t) => !t.completed),
    [relevantTasks],
  );

  const completedTasks = useMemo(
    () => relevantTasks.filter((t) => t.completed),
    [relevantTasks],
  );

  const groupedActiveTasks = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of activeTasks) {
      const dateKey = task.dueDate || task.scheduledDate || TODAY_STR;
      const bucket = map.get(dateKey);
      if (bucket) {
        bucket.push(task);
      } else {
        map.set(dateKey, [task]);
      }
    }
    const sortedKeys = Array.from(map.keys()).sort((a, b) => a.localeCompare(b));
    return sortedKeys.map((dateKey) => ({
      dateKey,
      tasks: map.get(dateKey)!.slice().sort(
        (a, b) => priorityWeight[a.priority] - priorityWeight[b.priority],
      ),
    }));
  }, [activeTasks]);

  if (!relevantTasks.length) {
    return (
      <div className="grid min-h-48 place-items-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] px-6 text-center">
        <div>
          <p className="text-sm font-medium">A clear day ahead.</p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Add the first thing you&apos;d like to make progress on.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-6">
        {groupedActiveTasks.map(({ dateKey, tasks: dateTasks }) => {
          const headerLabel = getDateHeaderLabel(dateKey);
          return (
            <div key={dateKey} className="space-y-1">
              <div className="mb-2 flex items-center gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  {headerLabel}
                </h3>
                <span className="h-px flex-1 bg-[var(--border)]" />
                <span className="text-xs text-[var(--muted-foreground)]">{dateTasks.length}</span>
              </div>
              <ul aria-label={`Tasks for ${headerLabel}`}>
                <AnimatePresence initial={false}>
                  {dateTasks.map((task) => (
                    <TaskRow key={task.id} task={task} />
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          );
        })}
      </div>

      {completedTasks.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer select-none text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
            Completed · {completedTasks.length}
          </summary>
          <ul className="mt-2" aria-label="Completed tasks">
            <AnimatePresence initial={false}>
              {completedTasks.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </AnimatePresence>
          </ul>
        </details>
      )}
    </div>
  );
}
