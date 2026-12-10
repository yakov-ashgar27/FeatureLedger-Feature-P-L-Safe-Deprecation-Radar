import { lookup } from "./snapshot";
import type { Me } from "@/lib/types";

export type Loaded<T> = { data: T; error: null } | { data: null; error: string };
export async function serverLoad<T>(path: string, _next = "/"): Promise<Loaded<T>> {
  const r = lookup("GET", path);
  if (!r) return { data: null, error: "This view is not part of the recorded demo data" };
  if (r.status >= 400) return { data: null, error: String((r.body as { detail?: unknown })?.detail ?? `HTTP ${r.status}`) };
  return { data: r.body as T, error: null };
}
export async function currentUser(): Promise<Me | null> {
  return (lookup("GET", "/api/v1/auth/me")?.body as Me) ?? null;
}
