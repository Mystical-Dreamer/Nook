"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useTodayStore } from "@/stores/today-store";

const selectFocus = (s: ReturnType<typeof useTodayStore.getState>) => s.focus;
const selectSetFocus = (s: ReturnType<typeof useTodayStore.getState>) => s.setFocus;

export const FocusCard = React.memo(function FocusCard() {
  const focus = useTodayStore(selectFocus);
  const setFocus = useTodayStore(selectSetFocus);
  const [draft, setDraft] = useState(focus);
  const [open, setOpen] = useState(false);

  const save = () => { setFocus(draft); setOpen(false); };
  return <section aria-labelledby="focus-heading" className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7"><div className="flex items-start justify-between gap-5"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Today&apos;s focus</p><h2 id="focus-heading" className="mt-3 max-w-xl text-xl font-semibold leading-snug tracking-[-0.035em] sm:text-2xl">{focus || "Make space for what matters."}</h2>{!focus && <p className="mt-2 text-sm text-[var(--muted-foreground)]">Choose one intention to guide your day.</p>}</div><Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) setDraft(focus); }}><DialogTrigger asChild><Button variant="ghost" size="sm">{focus ? "Edit" : "Set focus"}</Button></DialogTrigger><DialogContent><p className="text-lg font-semibold tracking-[-0.03em]">Set today&apos;s focus</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">Keep it clear, singular, and kind.</p><form onSubmit={(event) => { event.preventDefault(); save(); }} className="mt-6 space-y-4"><Input autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="What deserves your attention?" maxLength={120} /><div className="flex justify-end gap-2"><DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose><Button type="submit">Save focus</Button></div></form></DialogContent></Dialog></div></section>;
});
