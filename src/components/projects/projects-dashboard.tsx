"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TaskComposer } from "@/components/tasks/task-composer";
import { TaskList } from "@/components/tasks/task-list";
import type { Project } from "@/features/projects/types/project";
import { useTodayStore } from "@/stores/today-store";
import { useNoticeStore } from "@/stores/notice-store";
import { useMounted } from "@/lib/utils/use-mounted";

const colors = ["#3b4fe4", "#d97706", "#0d9488", "#8b5cf6"];

// Stable module-level selectors
const selectProjects = (s: ReturnType<typeof useTodayStore.getState>) => s.projects;
const selectTasks    = (s: ReturnType<typeof useTodayStore.getState>) => s.tasks;
const selectIsHydrated = (s: ReturnType<typeof useTodayStore.getState>) => s.isHydrated;

export function ProjectsDashboard() {
  const projects   = useTodayStore(selectProjects);
  const tasks      = useTodayStore(selectTasks);
  const isHydrated = useTodayStore(selectIsHydrated);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = projects.find((p) => p.id === selectedId);
  const mounted = useMounted();

  if (!mounted || !isHydrated) {
    return (
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-3 pb-20 sm:grid-cols-2">
        <div className="h-48 animate-pulse rounded-[var(--radius-xl)] bg-[var(--surface-muted)]" />
        <div className="h-48 animate-pulse rounded-[var(--radius-xl)] bg-[var(--surface-muted)]" />
      </div>
    );
  }

  if (selected) return <ProjectDetail project={selected} onBack={() => setSelectedId(null)} />;

  return (
    <div className="mx-auto max-w-5xl pb-20">
      <header className="mb-10 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Organization</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Projects</h1>
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">A home for work that belongs together.</p>
        </div>
        <ProjectEditor />
      </header>

      {projects.length === 0 ? (
        <div className="grid min-h-72 place-items-center rounded-[var(--radius-xl)] border border-dashed border-[var(--border-strong)] p-8 text-center">
          <div>
            <p className="text-base font-semibold">Nothing in motion yet.</p>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">Create a project to give your work a little structure.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((project, index) => {
            const projectTasks = tasks.filter((t) => t.projectId === project.id);
            const done = projectTasks.filter((t) => t.completed).length;
            const progress = projectTasks.length ? (done / projectTasks.length) * 100 : 0;

            return (
              <motion.button
                key={project.id}
                type="button"
                onClick={() => setSelectedId(project.id)}
                // Entrance: opacity + translateY — both GPU composited, zero layout work
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                // Hover: translateY via Framer (GPU transform, no shadow repaint)
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.22, ease: "easeOut", delay: index * 0.04 }}
                className="transform-gpu rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-[var(--shadow-sm)] transition-colors duration-150 hover:bg-[var(--surface-muted)]/50"
              >
                <div className="flex items-start justify-between">
                  <span className="size-3 rounded-full" style={{ backgroundColor: project.color }} />
                  <span className="text-xs text-[var(--muted-foreground)]">{done}/{projectTasks.length}</span>
                </div>
                <h2 className="mt-8 text-lg font-semibold tracking-[-0.03em]">{project.name}</h2>
                {project.description && (
                  <p className="mt-1 line-clamp-1 text-sm text-[var(--muted-foreground)]">{project.description}</p>
                )}
                {/* Progress bar — scaleX transform (GPU) instead of width (layout reflow) */}
                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <motion.div
                    className="h-full origin-left rounded-full"
                    style={{ backgroundColor: project.color }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: progress / 100 }}
                    transition={{ duration: 0.55, ease: "easeOut", delay: index * 0.04 + 0.12 }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProjectDetail({ project, onBack }: { project: Project; onBack: () => void }) {
  const allTasks = useTodayStore(selectTasks);
  const tasks = useMemo(() => allTasks.filter((t) => t.projectId === project.id), [allTasks, project.id]);
  const done = tasks.filter((t) => t.completed).length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const deleteProject  = useTodayStore((s) => s.deleteProject);
  const restoreProject = useTodayStore((s) => s.restoreProject);
  const showNotice     = useNoticeStore((s) => s.show);
  const remove = () => {
    const taskIds = tasks.map((t) => t.id);
    deleteProject(project.id);
    onBack();
    showNotice({ message: "Project deleted", actionLabel: "Undo", onAction: () => restoreProject(project, taskIds) });
  };

  return (
    <div className="mx-auto max-w-3xl pb-20">
      <Button variant="quiet" size="sm" className="-ml-3" onClick={onBack}>← All projects</Button>
      <header className="mt-6 border-b border-[var(--border)] pb-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="mb-4 block size-3 rounded-full" style={{ backgroundColor: project.color }} />
            <h1 className="text-3xl font-semibold tracking-[-0.045em]">{project.name}</h1>
            {project.description && <p className="mt-3 text-sm text-[var(--muted-foreground)]">{project.description}</p>}
          </div>
          <div className="flex gap-1">
            <ProjectEditor project={project} />
            <Button variant="ghost" size="sm" className="text-[var(--danger)]" onClick={remove}>Delete</Button>
          </div>
        </div>
        <div className="mt-7 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <div className="h-full rounded-full" style={{ width: `${progress}%`, backgroundColor: project.color }} />
          </div>
          <span className="text-xs font-medium text-[var(--muted-foreground)]">{progress}% complete</span>
        </div>
      </header>
      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-semibold tracking-[-0.035em]">Tasks</h2>
          <span className="text-sm text-[var(--muted-foreground)]">{tasks.length} total</span>
        </div>
        <TaskComposer projectId={project.id} />
        <div className="mt-4"><TaskList projectId={project.id} /></div>
      </section>
    </div>
  );
}

function ProjectEditor({ project }: { project?: Project }) {
  const createProject = useTodayStore((s) => s.createProject);
  const updateProject = useTodayStore((s) => s.updateProject);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [color, setColor] = useState(project?.color ?? colors[0]);
  const save = () => {
    if (!name.trim()) return;
    const data = { name: name.trim(), description: description.trim(), color };
    if (project) updateProject(project.id, data); else createProject(data);
    setOpen(false);
    if (!project) { setName(""); setDescription(""); }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={project ? "ghost" : "primary"} size="sm">{project ? "Edit" : "New project"}</Button>
      </DialogTrigger>
      <DialogContent>
        <h2 className="text-lg font-semibold tracking-[-0.03em]">{project ? "Edit project" : "New project"}</h2>
        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="mt-6 space-y-4">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" autoFocus maxLength={80} />
          <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short description (optional)" maxLength={180} />
          <div className="flex items-center gap-2">
            {colors.map((value) => (
              <button key={value} type="button" onClick={() => setColor(value)} className="grid size-8 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]">
                <span className="size-5 rounded-full" style={{ backgroundColor: value, outline: color === value ? "2px solid var(--foreground)" : "none", outlineOffset: "3px" }} />
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
            <Button type="submit">{project ? "Save changes" : "Create project"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
