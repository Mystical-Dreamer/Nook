"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Task, TaskPriority, Subtask } from "@/features/tasks/types/task";
import type { Project } from "@/features/projects/types/project";

type TodayState = {
  focus: string;
  tasks: Task[];
  projects: Project[];
  isHydrated: boolean;
  updateTask: (id: string, patch: Partial<Pick<Task, "title" | "priority" | "dueDate" | "time" | "scheduledDate" | "projectId" | "subtasks">>) => void;
  setFocus: (focus: string) => void;
  addTask: (task: Pick<Task, "title" | "priority" | "dueDate" | "scheduledDate" | "projectId">) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  restoreTask: (task: Task) => void;
  setPriority: (id: string, priority: TaskPriority) => void;
  assignProject: (id: string, projectId?: string) => void;
  createProject: (project: Pick<Project, "name" | "description" | "color">) => void;
  updateProject: (id: string, project: Pick<Project, "name" | "description" | "color">) => void;
  deleteProject: (id: string) => void;
  restoreProject: (project: Project, taskIds: string[]) => void;
  setHydrated: (value: boolean) => void;
};

export const useTodayStore = create<TodayState>()(persist((set) => ({
  focus: "",
  tasks: [],
  projects: [],
  isHydrated: false,
  setFocus: (focus) => set({ focus: focus.trim() }),
  updateTask: (id, patch) => set((state) => ({ tasks: state.tasks.map((task) => task.id === id ? { ...task, ...patch } : task) })),
  addTask: ({ title, priority, dueDate, scheduledDate, projectId }) => set((state) => ({
    tasks: [...state.tasks, { id: crypto.randomUUID(), title: title.trim(), priority, dueDate: dueDate || undefined, scheduledDate: scheduledDate || undefined, projectId: projectId || undefined, completed: false, createdAt: new Date().toISOString() }],
  })),
  toggleTask: (id) => set((state) => ({ tasks: state.tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task) })),
  deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
  restoreTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  setPriority: (id, priority) => set((state) => ({ tasks: state.tasks.map((task) => task.id === id ? { ...task, priority } : task) })),
  assignProject: (id, projectId) => set((state) => ({ tasks: state.tasks.map((task) => task.id === id ? { ...task, projectId } : task) })),
  createProject: (project) => set((state) => ({ projects: [...state.projects, { ...project, id: crypto.randomUUID(), createdAt: new Date().toISOString() }] })),
  updateProject: (id, project) => set((state) => ({ projects: state.projects.map((item) => item.id === id ? { ...item, ...project } : item) })),
  deleteProject: (id) => set((state) => ({ projects: state.projects.filter((project) => project.id !== id), tasks: state.tasks.map((task) => task.projectId === id ? { ...task, projectId: undefined } : task) })),
  restoreProject: (project, taskIds) => set((state) => ({ projects: [...state.projects, project], tasks: state.tasks.map((task) => taskIds.includes(task.id) ? { ...task, projectId: project.id } : task) })),
  setHydrated: (isHydrated) => set({ isHydrated }),
}), { name: "nook-today", partialize: (state) => ({ focus: state.focus, tasks: state.tasks, projects: state.projects }), onRehydrateStorage: () => (state) => state?.setHydrated(true) }));
