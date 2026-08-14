import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center rounded-[var(--radius-full)] bg-[var(--accent-muted)] px-2.5 py-1 text-xs font-medium text-[var(--accent)]", className)} {...props} />;
}
