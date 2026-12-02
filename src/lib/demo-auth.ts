"use client";

const STORAGE_KEY = "kendrafi_demo_user";
const AUTH_EVENT = "kendrafi-auth-change";

export type DemoUser = {
  email: string;
};

export function getDemoUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoUser>;
    return parsed?.email ? { email: parsed.email } : null;
  } catch {
    return null;
  }
}

export function setDemoUser(emailInput: string): DemoUser {
  const cleaned = emailInput.trim() || "demo@kendrafi.org";
  const user: DemoUser = { email: cleaned };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }
  return user;
}

export function clearDemoUser(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
}

export function subscribeDemoAuth(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(AUTH_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
