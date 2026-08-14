"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNoticeStore } from "@/stores/notice-store";

export function Toast() {
  const notice = useNoticeStore((state) => state.notice);
  const clear = useNoticeStore((state) => state.clear);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(clear, 5000); return () => window.clearTimeout(timer); }, [notice, clear]);
  return <AnimatePresence>{notice && <motion.div role="status" initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.18 }} className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-raised)] px-3 py-2.5 shadow-[var(--shadow-lg)] lg:bottom-6"><span className="text-sm text-[var(--foreground)]">{notice.message}</span>{notice.onAction && <Button variant="ghost" size="sm" onClick={() => { notice.onAction?.(); clear(); }}>{notice.actionLabel ?? "Undo"}</Button>}</motion.div>}</AnimatePresence>;
}
