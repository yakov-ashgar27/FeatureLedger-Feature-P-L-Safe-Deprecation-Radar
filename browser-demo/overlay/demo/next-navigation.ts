import { useMemo } from "react";
import { navigate, splitHref, useHref } from "./router";

export function usePathname() { return splitHref(useHref()).path; }
export function useSearchParams() { const href = useHref(); return useMemo(() => splitHref(href).search, [href]); }
export function useRouter() {
  return { push: (h: string) => navigate(h), replace: (h: string) => navigate(h, true), refresh: () => window.dispatchEvent(new HashChangeEvent("hashchange")), back: () => history.back(), prefetch: () => undefined };
}
export function redirect(h: string): never { navigate(h, true); throw new Error("redirect"); }
