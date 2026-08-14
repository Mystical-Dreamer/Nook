"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import type { TaskPriority } from "@/features/tasks/types/task";
import { useTodayStore } from "@/stores/today-store";

const priorityLabels: Record<TaskPriority, string> = { low: "Low", medium: "Medium", high: "High" };

export function TaskComposer({ projectId }: { projectId?: string }) {
  const addTask = useTodayStore((state) => state.addTask);
  const [title, setTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState<string | undefined>();
  useEffect(() => { const focus = () => inputRef.current?.focus(); window.addEventListener("nook:quick-add", focus); return () => window.removeEventListener("nook:quick-add", focus); }, []);
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!title.trim()) return; addTask({ title, priority, dueDate, scheduledDate: dueDate, projectId }); setTitle(""); setPriority("medium"); setDueDate(undefined); };
  return <form onSubmit={submit} className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[var(--shadow-sm)]"><div className="flex gap-2"><Input ref={inputRef} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task…" aria-label="New task" className="border-0 bg-transparent shadow-none focus:ring-0" maxLength={180} /><Button type="submit" size="sm" disabled={!title.trim()}>Add</Button></div><div className="mt-2 flex items-center gap-2 border-t border-[var(--border)] pt-2"><label className="sr-only" htmlFor="task-priority">Priority</label><select id="task-priority" value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} className="h-7 rounded-[var(--radius-sm)] bg-[var(--surface-muted)] px-2 text-xs font-medium text-[var(--muted-foreground)] outline-none focus:ring-2 focus:ring-[var(--ring)]"><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select><span className="text-xs text-[var(--subtle-foreground)]">{priorityLabels[priority]}</span><div className="ml-auto"><DatePicker value={dueDate} onChange={setDueDate} label="Plan" /></div></div></form>;
}
