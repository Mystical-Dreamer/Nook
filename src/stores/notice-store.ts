"use client";

import { create } from "zustand";

type Notice = { id: number; message: string; actionLabel?: string; onAction?: () => void };
type NoticeState = { notice: Notice | null; show: (notice: Omit<Notice, "id">) => void; clear: () => void };

let nextId = 0;
export const useNoticeStore = create<NoticeState>((set) => ({
  notice: null,
  show: (notice) => set({ notice: { ...notice, id: nextId += 1 } }),
  clear: () => set({ notice: null }),
}));
