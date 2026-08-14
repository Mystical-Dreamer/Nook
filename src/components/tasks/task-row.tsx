"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { format, isToday, parseISO } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { TaskEditModal } from "@/components/tasks/task-edit-modal";
import type { Task, TaskPriority } from "@/features/tasks/types/task";
import { useTodayStore } from "@/stores/today-store";
import { useNoticeStore } from "@/stores/notice-store";
import { cn } from "@/lib/utils/cn";

const priorityStyles: Record<TaskPriority, string> = {
  low: "bg-slate-400",
  medium: "bg-amber-500",
  high: "bg-[var(--danger)]",
};
const nextPriority: Record<TaskPriority, TaskPriority> = {
  low: "medium",
  medium: "high",
  high: "low",
};

// Individual module-level selectors — each returns a stable function reference
// (Zustand never replaces action functions), so useSyncExternalStore's
// Object.is check always sees the same value → no infinite loop.
const selectToggleTask   = (s: ReturnType<typeof useTodayStore.getState>) => s.toggleTask;
const selectDeleteTask   = (s: ReturnType<typeof useTodayStore.getState>) => s.deleteTask;
const selectRestoreTask  = (s: ReturnType<typeof useTodayStore.getState>) => s.restoreTask;
const selectSetPriority  = (s: ReturnType<typeof useTodayStore.getState>) => s.setPriority;
const selectAssignProject = (s: ReturnType<typeof useTodayStore.getState>) => s.assignProject;
const selectProjects     = (s: ReturnType<typeof useTodayStore.getState>) => s.projects;

export const TaskRow = React.memo(function TaskRow({ task }: { task: Task }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  // Each selector returns a primitive reference — safe for useSyncExternalStore
  const toggleTask    = useTodayStore(selectToggleTask);
  const deleteTask    = useTodayStore(selectDeleteTask);
  const restoreTask   = useTodayStore(selectRestoreTask);
  const setPriority   = useTodayStore(selectSetPriority);
  const assignProject = useTodayStore(selectAssignProject);
  const projects      = useTodayStore(selectProjects);

  const showNotice = useNoticeStore((s) => s.show);

  // Pre-compute display values (cheap, no store subscription needed)
  const due = task.dueDate ? parseISO(task.dueDate) : null;
  const dueLabel = due ? (isToday(due) ? "Due today" : format(due, "MMM d")) : null;
  const timeLabel = task.time ? task.time.slice(0, 5) : null;
  const subtasks = task.subtasks ?? [];
  const subtaskTotal = subtasks.length;
  const subtaskDone = subtasks.filter((s) => s.completed).length;
  const hasSubtasks = subtaskTotal > 0;

  // ── Stable callbacks — useCallback so React.memo on children holds ──
  const handleComplete = useCallback(() => {
    toggleTask(task.id);
    if (!task.completed) {
      showNotice({
        message: "Task completed",
        actionLabel: "Undo",
        onAction: () => toggleTask(task.id),
      });
    }
  }, [task.id, task.completed, toggleTask, showNotice]);

  const handleDelete = useCallback(() => {
    deleteTask(task.id);
    showNotice({
      message: "Task deleted",
      actionLabel: "Undo",
      onAction: () => restoreTask(task),
    });
  }, [task, deleteTask, restoreTask, showNotice]);

  const handlePriority = useCallback(
    () => setPriority(task.id, nextPriority[task.priority]),
    [task.id, task.priority, setPriority],
  );

  const handleAssignProject = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) =>
      assignProject(task.id, e.target.value || undefined),
    [task.id, assignProject],
  );

  const openEdit = useCallback(() => setEditOpen(true), []);
  const openDelete = useCallback(() => setDeleteOpen(true), []);
  const confirmDelete = useCallback(() => {
    handleDelete();
    setDeleteOpen(false);
  }, [handleDelete]);

  return (
    <>
      <motion.li
        initial={{ opacity: 0 }}
        animate={{ opacity: task.completed ? 0.58 : 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="group relative z-0 -mx-2 flex min-h-14 transform-gpu items-center gap-3 overflow-hidden rounded-[var(--radius-md)] border-b border-[var(--border)] px-2 py-3 transition-colors duration-150 ease-out hover:z-10 hover:bg-[var(--surface-muted)]/60 motion-reduce:transform-none last:border-b-0"
      >
        <Checkbox
          checked={task.completed}
          onChange={handleComplete}
          aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
        />

        <button
          type="button"
          onClick={openEdit}
          className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-[var(--radius-sm)]"
          aria-label={`Edit task: ${task.title}`}
        >
          <span
            className={cn(
              "block text-sm font-medium transition-[color,text-decoration-color] duration-200",
              task.completed
                ? "text-[var(--subtle-foreground)] line-through decoration-[var(--subtle-foreground)]"
                : "text-[var(--foreground)] no-underline",
            )}
          >
            {task.title}
          </span>
          {hasSubtasks && (
            <div className="mt-1 flex items-center gap-1.5">
              <div className="h-1 w-16 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300"
                  style={{ width: `${(subtaskDone / subtaskTotal) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-[var(--muted-foreground)]">
                {subtaskDone}/{subtaskTotal}
              </span>
            </div>
          )}
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openDelete}
            className="grid size-7 transform-gpu place-items-center rounded-[var(--radius-sm)] text-[var(--subtle-foreground)] transition-[opacity,transform,background-color,color] duration-200 hover:bg-[var(--surface-muted)] hover:text-[var(--danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] md:translate-x-2 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4">
              <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handlePriority}
            className="grid size-6 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            aria-label={`Change ${task.title} priority`}
            title={`${task.priority} priority`}
          >
            <span className={cn("size-2 rounded-full", priorityStyles[task.priority])} />
          </button>

          {projects.length > 0 && (
            <select
              value={task.projectId ?? ""}
              onChange={handleAssignProject}
              aria-label={`Assign ${task.title} to project`}
              className="hidden max-w-24 rounded-[var(--radius-sm)] bg-transparent px-1 text-[11px] text-[var(--muted-foreground)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] md:block"
            >
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}

          {(dueLabel || timeLabel) && (
            <span className="text-[11px] text-[var(--muted-foreground)] sm:text-xs">
              {dueLabel}{timeLabel ? ` · ${timeLabel}` : ""}
            </span>
          )}
        </div>
      </motion.li>

      {editOpen && <TaskEditModal task={task} open={editOpen} onOpenChange={setEditOpen} />}

      {deleteOpen && (
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent className="max-w-sm p-5">
            <h2 className="text-base font-semibold tracking-[-0.02em]">Delete this task?</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-foreground)]">
              This removes "{task.title}" from your list. You can undo it right after.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="ghost" size="sm">Cancel</Button>
              </DialogClose>
              <Button
                size="sm"
                className="bg-[var(--danger)] text-white hover:brightness-95"
                onClick={confirmDelete}
              >
                Delete
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
});
