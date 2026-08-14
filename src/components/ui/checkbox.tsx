"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Checkbox({ className, checked, defaultChecked, onChange, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [internalChecked, setInternalChecked] = useState(Boolean(defaultChecked));
  const isChecked = checked ?? internalChecked;
  return <label htmlFor={id} className="inline-flex cursor-pointer items-center"><input id={id} type="checkbox" checked={isChecked} onChange={(event) => { if (checked === undefined) setInternalChecked(event.target.checked); onChange?.(event); }} className="sr-only" {...props} /><span aria-hidden className={cn("grid size-5 place-items-center rounded-[6px] border transition duration-200", isChecked ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]" : "border-[var(--border-strong)] bg-[var(--surface)]", className)}><svg viewBox="0 0 16 16" fill="none" className={cn("size-3 transition", isChecked ? "scale-100 opacity-100" : "scale-75 opacity-0")}><path d="m3 8 3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span></label>;
}
