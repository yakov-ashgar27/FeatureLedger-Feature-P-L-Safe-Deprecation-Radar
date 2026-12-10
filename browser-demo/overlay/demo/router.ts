// Hash router for the static demo: "#/features/x?y=1" stands in for the Next.js URL.
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
window.addEventListener("hashchange", () => listeners.forEach((l) => l()));
export const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const currentHref = () => (window.location.hash.replace(/^#/, "") || "/");
export const useHref = () => useSyncExternalStore(subscribe, currentHref);
export function navigate(href: string, replace = false) {
  const h = "#" + href;
  if (replace) history.replaceState(null, "", h); else history.pushState(null, "", h);
  listeners.forEach((l) => l());
  window.scrollTo({ top: 0 });
}
export const splitHref = (href: string) => {
  const [path, q = ""] = href.split("?");
  return { path: path || "/", search: new URLSearchParams(q) };
};
