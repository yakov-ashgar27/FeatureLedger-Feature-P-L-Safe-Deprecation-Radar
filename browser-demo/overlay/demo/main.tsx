import { type ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MeProvider } from "@/components/Auth";
import { DemoBanner } from "@/components/DemoBanner";
import { Nav } from "@/components/Nav";
import type { Me } from "@/lib/types";
import { currentUser } from "@/lib/server";
import { loadSnapshot } from "./snapshot";
import { navigate, splitHref, useHref } from "./router";
import Ledger from "@/app/page";
import Feature from "@/app/features/[key]/page";
import Simulator from "@/app/simulator/page";
import Sunset from "@/app/sunset/page";
import Mappings from "@/app/mappings/page";
import Integrations from "@/app/integrations/page";
import ZombieGuard from "@/app/zombie-guard/page";
import Reports from "@/app/reports/page";
import Settings from "@/app/settings/page";
import Glossary from "@/app/glossary/page";

type AnyPage = (props: any) => ReactNode | Promise<ReactNode>; // eslint-disable-line @typescript-eslint/no-explicit-any
const ROUTES: [RegExp, AnyPage][] = [
  [/^\/$/, Ledger], [/^\/features\/([^/]+)$/, Feature], [/^\/simulator$/, Simulator], [/^\/sunset$/, Sunset],
  [/^\/mappings$/, Mappings], [/^\/integrations$/, Integrations], [/^\/zombie-guard$/, ZombieGuard],
  [/^\/reports$/, Reports], [/^\/settings$/, Settings], [/^\/glossary$/, Glossary],
];

/** Runs a Next.js page (server components are async functions) and renders what it returns. */
function Page({ href }: { href: string }) {
  const { path, search } = splitHref(href);
  const hit = ROUTES.map(([re, C]) => [path.match(re), C] as const).find(([m]) => m);
  const [out, setOut] = useState<{ href: string; node: ReactNode } | null>(null);
  useEffect(() => {
    if (!hit) return;
    const [m, C] = hit;
    const props = { params: Promise.resolve({ key: decodeURIComponent(m![1] ?? "") }), searchParams: Promise.resolve(Object.fromEntries(search)) };
    let alive = true;
    const isAsync = C.constructor.name === "AsyncFunction";
    if (!isAsync) { setOut({ href, node: <C {...props} /> }); return; }
    Promise.resolve(C(props)).then((node) => alive && setOut({ href, node }));
    return () => { alive = false; };
  }, [href]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!hit) return <div className="card p-6 text-sm">Page not found. <a className="underline" href="#/">Back to the ledger</a></div>;
  if (!out) return <div className="py-20 text-center text-sm text-ink-3">Loading…</div>;
  return <div key={out.href}>{out.node}</div>;
}

const LINKS = [
  ["/", "Feature P&L"], ["/simulator", "What-if simulator"], ["/sunset", "Safe Sunset"], ["/mappings", "Feature Graph"],
  ["/integrations", "Integrations"], ["/zombie-guard", "Zombie-Guard"], ["/reports", "Executive brief"],
  ["/settings", "Settings"], ["/glossary", "Glossary"],
];
function MobileNav({ href }: { href: string }) {
  const path = splitHref(href).path;
  return (
    <nav className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-rule bg-surface px-3 py-2 lg:hidden">
      <span className="mr-2 self-center whitespace-nowrap text-sm font-semibold">FeatureLedger</span>
      {LINKS.map(([h, label]) => {
        const active = h === "/" ? path === "/" || path.startsWith("/features") : path.startsWith(h);
        return <a key={h} href={"#" + h} className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm ${active ? "bg-[#efeee9] text-ink" : "text-ink-2"}`}>{label}</a>;
      })}
    </nav>
  );
}

function App({ me }: { me: Me | null }) {
  const href = useHref();
  return (
    <MeProvider me={me}>
      <div className="flex min-h-screen">
        <div className="hidden lg:flex"><Nav /></div>
        <div className="min-w-0 flex-1">
          <DemoBanner />
          <MobileNav href={href} />
          <main className="px-4 py-5 lg:px-8 lg:py-7 print:p-0"><Page href={href} /></main>
        </div>
      </div>
    </MeProvider>
  );
}

// Plain <a href="/..."> links inside the pages become in-app navigations.
document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest?.("a");
  const href = a?.getAttribute("href");
  if (!a || !href || !href.startsWith("/") || href.startsWith("/api/") || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  navigate(href.split("#")[0] || "/");
});

loadSnapshot().then(async () => {
  const me = await currentUser();
  createRoot(document.getElementById("root")!).render(<App me={me} />);
});
