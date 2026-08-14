"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthUser = { name: string; passwordHash: string };

type AuthState = {
  /** Registered users keyed by lowercase name */
  users: Record<string, AuthUser>;
  /** Currently logged-in username, null if logged out */
  currentUser: string | null;
  isHydrated: boolean;

  signUp: (name: string, password: string) => { ok: true } | { ok: false; error: string };
  logIn: (name: string, password: string) => { ok: true } | { ok: false; error: string };
  logOut: () => void;
  setHydrated: (v: boolean) => void;
};

/** Trivial deterministic hash — good enough for a local-only, no-backend system. */
function hashPassword(password: string): string {
  let h = 5381;
  for (let i = 0; i < password.length; i++) {
    h = ((h << 5) + h) ^ password.charCodeAt(i);
    h = h >>> 0; // keep 32-bit unsigned
  }
  return h.toString(16);
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: {},
      currentUser: null,
      isHydrated: false,

      signUp: (name, password) => {
        const key = name.trim().toLowerCase();
        if (!key) return { ok: false, error: "Name cannot be empty." };
        if (password.length < 4) return { ok: false, error: "Password must be at least 4 characters." };
        if (get().users[key]) return { ok: false, error: "An account with that name already exists." };
        set((s) => ({
          users: { ...s.users, [key]: { name: name.trim(), passwordHash: hashPassword(password) } },
          currentUser: name.trim(),
        }));
        return { ok: true };
      },

      logIn: (name, password) => {
        const key = name.trim().toLowerCase();
        const user = get().users[key];
        if (!user) return { ok: false, error: "No account found with that name." };
        if (user.passwordHash !== hashPassword(password)) return { ok: false, error: "Incorrect password." };
        set({ currentUser: user.name });
        return { ok: true };
      },

      logOut: () => set({ currentUser: null }),

      setHydrated: (v) => set({ isHydrated: v }),
    }),
    {
      name: "nook-auth",
      partialize: (s) => ({ users: s.users, currentUser: s.currentUser }),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
