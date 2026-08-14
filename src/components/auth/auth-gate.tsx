"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useMounted } from "@/lib/utils/use-mounted";

type Screen = "welcome" | "login" | "signup";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.18 } },
};

function Logo() {
  return (
    <div className="grid size-12 place-items-center rounded-[var(--radius-sm)] bg-[var(--foreground)] text-[var(--background)] shadow-md">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <path d="m6 12 4 4 8-9" />
      </svg>
    </div>
  );
}

function FieldError({ msg }: { msg: string }) {
  return (
    <p role="alert" className="mt-1.5 text-xs text-[var(--danger)]">
      {msg}
    </p>
  );
}

function AuthInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none transition-all focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)]/20"
    />
  );
}

function AuthButton({ children, variant = "primary", ...props }: { children: ReactNode; variant?: "primary" | "ghost" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={props.type ?? "button"}
      {...props}
      className={
        variant === "primary"
          ? "w-full rounded-[var(--radius-md)] bg-[var(--foreground)] px-5 py-3 text-sm font-semibold text-[var(--background)] transition-all hover:opacity-85 active:scale-[0.98] disabled:opacity-40"
          : "w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-transparent px-5 py-3 text-sm font-medium text-[var(--foreground)] transition-all hover:bg-[var(--surface-muted)] active:scale-[0.98]"
      }
    >
      {children}
    </button>
  );
}

function WelcomeScreen({ onChoice }: { onChoice: (s: "login" | "signup") => void }) {
  return (
    <motion.div key="welcome" {...fadeUp} className="flex flex-col items-center text-center">
      <Logo />
      <h1 className="mt-6 text-3xl font-semibold tracking-[-0.045em]">Welcome to Nook</h1>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">Your quiet personal workspace.</p>
      <div className="mt-10 flex w-full flex-col gap-3">
        <AuthButton variant="primary" onClick={() => onChoice("signup")}>
          Create an account
        </AuthButton>
        <AuthButton variant="ghost" onClick={() => onChoice("login")}>
          Log in
        </AuthButton>
      </div>
    </motion.div>
  );
}

function SignUpScreen({ onBack }: { onBack: () => void }) {
  const signUp = useAuthStore((s) => s.signUp);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    const result = signUp(name, password);
    if (!result.ok) setError(result.error);
  }

  return (
    <motion.div key="signup" {...fadeUp}>
      <button type="button" onClick={onBack} className="mb-6 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back
      </button>
      <Logo />
      <h1 className="mt-6 text-2xl font-semibold tracking-[-0.04em]">Create your account</h1>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">It only takes a few seconds.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        <div>
          <label htmlFor="signup-name" className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Name</label>
          <AuthInput id="signup-name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </div>
        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Password</label>
          <AuthInput id="signup-password" type="password" placeholder="Choose a password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Confirm Password</label>
          <AuthInput id="signup-confirm" type="password" placeholder="Repeat your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </div>
        {error && <FieldError msg={error} />}
        <AuthButton type="submit" variant="primary">Sign up</AuthButton>
      </form>
    </motion.div>
  );
}

function LoginScreen({ onBack }: { onBack: () => void }) {
  const logIn = useAuthStore((s) => s.logIn);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const result = logIn(name, password);
    if (!result.ok) setError(result.error);
  }

  return (
    <motion.div key="login" {...fadeUp}>
      <button type="button" onClick={onBack} className="mb-6 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back
      </button>
      <Logo />
      <h1 className="mt-6 text-2xl font-semibold tracking-[-0.04em]">Welcome back</h1>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Log in to your Nook workspace.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
        <div>
          <label htmlFor="login-name" className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Name</label>
          <AuthInput id="login-name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </div>
        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Password</label>
          <AuthInput id="login-password" type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <FieldError msg={error} />}
        <AuthButton type="submit" variant="primary">Log in</AuthButton>
      </form>
    </motion.div>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const mounted = useMounted();
  const [screen, setScreen] = useState<Screen>("welcome");

  // While not hydrated / mounted, render nothing to avoid flash
  if (!mounted || !isHydrated) return null;

  // Logged in — render the app
  if (currentUser) return <>{children}</>;

  // Not logged in — render auth overlay
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[var(--background)] px-5">
      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          {screen === "welcome" && <WelcomeScreen key="welcome" onChoice={setScreen} />}
          {screen === "signup" && <SignUpScreen key="signup" onBack={() => setScreen("welcome")} />}
          {screen === "login" && <LoginScreen key="login" onBack={() => setScreen("welcome")} />}
        </AnimatePresence>
      </div>
    </div>
  );
}
