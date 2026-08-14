"use client";

import { useState, useRef, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { DayPicker } from "react-day-picker";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskPriority, Subtask } from "@/features/tasks/types/task";
import { useTodayStore } from "@/stores/today-store";

// ─── Priority config ────────────────────────────────────────────────────────
const PRIORITIES: { value: TaskPriority; label: string; dot: string }[] = [
  { value: "low", label: "Low", dot: "bg-slate-400" },
  { value: "medium", label: "Medium", dot: "bg-amber-500" },
  { value: "high", label: "High", dot: "bg-[var(--danger)]" },
];

// ─── Inline date picker ──────────────────────────────────────────────────────
function InlineDatePicker({ value, onChange }: { value?: string; onChange: (v: string | undefined) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = value ? parseISO(value) : undefined;

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 text-xs text-[var(--foreground)] transition hover:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-3.5 text-[var(--muted-foreground)]">
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
        </svg>
        {selected ? format(selected, "MMM d, yyyy") : "No date"}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-[calc(100%+0.4rem)] z-50 w-[19rem] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-raised)] p-3 shadow-[var(--shadow-lg)]"
          >
            <DayPicker
              mode="single"
              selected={selected}
              onSelect={(date) => { onChange(date ? format(date, "yyyy-MM-dd") : undefined); if (date) setOpen(false); }}
              showOutsideDays
              classNames={{
                months: "flex", month: "w-full",
                month_caption: "mb-3 flex h-8 items-center justify-center text-sm font-semibold",
                nav: "absolute inset-x-3 top-3 flex justify-between",
                button_previous: "grid size-8 place-items-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]",
                button_next: "grid size-8 place-items-center rounded-[var(--radius-sm)] text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]",
                month_grid: "w-full border-collapse", weekdays: "text-xs text-[var(--subtle-foreground)]",
                weekday: "h-8 font-medium", week: "", day: "size-9 p-0 text-center",
                day_button: "grid size-9 place-items-center rounded-[var(--radius-sm)] text-sm outline-none transition hover:bg-[var(--surface-muted)] focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
                selected: "[&>button]:bg-[var(--accent)] [&>button]:text-[var(--accent-foreground)] hover:[&>button]:bg-[var(--accent)]",
                today: "font-semibold text-[var(--accent)]", outside: "text-[var(--subtle-foreground)]", disabled: "opacity-40",
              }}
            />
            <button type="button" onClick={() => { onChange(undefined); setOpen(false); }} className={cn("mt-2 w-full rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-xs text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]", !value && "invisible")}>
              Clear date
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Subtask list ────────────────────────────────────────────────────────────
function SubtaskEditor({ subtasks, onChange }: { subtasks: Subtask[]; onChange: (s: Subtask[]) => void }) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addSubtask() {
    const title = draft.trim();
    if (!title) return;
    onChange([...subtasks, { id: crypto.randomUUID(), title, completed: false }]);
    setDraft("");
    inputRef.current?.focus();
  }

  function toggleSubtask(id: string) {
    onChange(subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
  }

  function removeSubtask(id: string) {
    onChange(subtasks.filter((s) => s.id !== id));
  }

  return (
    <div className="space-y-1.5">
      <AnimatePresence initial={false}>
        {subtasks.map((sub) => (
          <motion.div
            key={sub.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-2 overflow-hidden rounded-[var(--radius-sm)] px-2 py-1.5 hover:bg-[var(--surface-muted)]"
          >
            <button
              type="button"
              onClick={() => toggleSubtask(sub.id)}
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded border transition-colors",
                sub.completed
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border-strong)] bg-transparent hover:border-[var(--accent)]"
              )}
              aria-label={sub.completed ? "Mark subtask incomplete" : "Mark subtask complete"}
            >
              {sub.completed && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="size-2.5">
                  <path d="m6 12 4 4 8-8" />
                </svg>
              )}
            </button>
            <span className={cn("flex-1 text-sm", sub.completed && "text-[var(--subtle-foreground)] line-through")}>{sub.title}</span>
            <button
              type="button"
              onClick={() => removeSubtask(sub.id)}
              className="grid size-5 place-items-center rounded text-[var(--subtle-foreground)] hover:text-[var(--danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              aria-label="Remove subtask"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSubtask(); } }}
          placeholder="Add a subtask…"
          className="h-8 flex-1 rounded-[var(--radius-sm)] border border-dashed border-[var(--border-strong)] bg-transparent px-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--subtle-foreground)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]/20"
        />
        <button
          type="button"
          onClick={addSubtask}
          disabled={!draft.trim()}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--surface-muted)] text-[var(--muted-foreground)] transition hover:bg-[var(--border)] disabled:opacity-40"
          aria-label="Add subtask"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── Section label ───────────────────────────────────────────────────────────
function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted-foreground)]">{children}</p>;
}

// ─── Main modal ──────────────────────────────────────────────────────────────
export function TaskEditModal({ task, open, onOpenChange }: { task: Task; open: boolean; onOpenChange: (v: boolean) => void }) {
  if (!open) return null;

  const updateTask = useTodayStore((s) => s.updateTask);
  const projects = useTodayStore((s) => s.projects);

  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [dueDate, setDueDate] = useState<string | undefined>(task.dueDate);
  const [time, setTime] = useState<string>(task.time ?? "");
  const [projectId, setProjectId] = useState<string>(task.projectId ?? "");
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks ?? []);

  // Reset when task changes
  useEffect(() => {
    if (open) {
      setTitle(task.title);
      setPriority(task.priority);
      setDueDate(task.dueDate);
      setTime(task.time ?? "");
      setProjectId(task.projectId ?? "");
      setSubtasks(task.subtasks ?? []);
    }
  }, [open, task]);

  function save() {
    if (!title.trim()) return;
    updateTask(task.id, {
      title: title.trim(),
      priority,
      dueDate: dueDate || undefined,
      time: time || undefined,
      scheduledDate: dueDate || undefined,
      projectId: projectId || undefined,
      subtasks,
    });
    onOpenChange(false);
  }

  const hasProgress = subtasks.length > 0;
  const doneCount = subtasks.filter((s) => s.completed).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        {/* Header */}
        <div className="border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              <div className={cn("size-2.5 rounded-full", PRIORITIES.find((p) => p.value === priority)?.dot)} />
            </div>
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); save(); } }}
              rows={1}
              className="w-full resize-none bg-transparent text-base font-semibold tracking-[-0.02em] text-[var(--foreground)] placeholder:text-[var(--subtle-foreground)] outline-none"
              style={{ minHeight: "1.5rem" }}
              placeholder="Task title"
              aria-label="Task title"
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = `${el.scrollHeight}px`;
              }}
            />
          </div>
          {hasProgress && (
            <div className="mt-3 flex items-center gap-2 pl-5">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${(doneCount / subtasks.length) * 100}%` }} />
              </div>
              <span className="text-[11px] text-[var(--muted-foreground)]">{doneCount}/{subtasks.length}</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="space-y-5 overflow-y-auto px-6 py-5" style={{ maxHeight: "calc(90dvh - 14rem)" }}>
          {/* Priority */}
          <div>
            <FieldLabel>Priority</FieldLabel>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-all",
                    priority === p.value
                      ? "border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted-foreground)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", p.dot)} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due date + Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>Due date</FieldLabel>
              <InlineDatePicker value={dueDate} onChange={setDueDate} />
            </div>
            <div>
              <FieldLabel>Time</FieldLabel>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 text-xs text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]/20"
              />
            </div>
          </div>

          {/* Project */}
          {projects.length > 0 && (
            <div>
              <FieldLabel>Project</FieldLabel>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 text-xs text-[var(--foreground)] outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]/20"
              >
                <option value="">No project</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Subtasks */}
          <div>
            <FieldLabel>Subtasks</FieldLabel>
            <SubtaskEditor subtasks={subtasks} onChange={setSubtasks} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] px-6 py-4">
          <DialogClose asChild>
            <Button variant="ghost" size="sm">Cancel</Button>
          </DialogClose>
          <Button size="sm" onClick={save} disabled={!title.trim()}>
            Save changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
