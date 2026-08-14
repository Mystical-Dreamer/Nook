export type TaskPriority = "low" | "medium" | "high";

export type Subtask = {
  id: string;
  title: string;
  completed: boolean;
};

export type Task = {
  id: string;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate?: string;
  time?: string;
  scheduledDate?: string;
  projectId?: string;
  createdAt: string;
  subtasks?: Subtask[];
};

