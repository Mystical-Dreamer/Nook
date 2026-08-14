import { Slot } from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "quiet";
  size?: "sm" | "md" | "lg" | "icon";
  asChild?: boolean;
};

const variants = {
  primary: "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm hover:brightness-[0.96]",
  secondary: "border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-sm hover:bg-[var(--surface-muted)]",
  ghost: "text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]",
  quiet: "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
};

const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-11 px-5 text-sm", icon: "size-10" };

export function Button({ className, variant = "primary", size = "md", asChild, children, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn("inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-md)] font-medium transition-[background-color,color,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-50", variants[variant], sizes[size], className)} {...props}>{children}</Component>;
}
