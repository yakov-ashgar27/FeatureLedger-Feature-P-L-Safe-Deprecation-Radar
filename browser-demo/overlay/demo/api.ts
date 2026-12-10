// Browser demo: the dashboard's API client, answered from the recorded live-demo snapshot.
// Reads are exact recordings; the what-if simulator is recomputed here (core/simulate.py);
// actions that would change data explain that the static demo is read-only.
import { lookup, simulations } from "./snapshot";
import type { SimulationResult } from "@/lib/types";

export class ApiError extends Error {
  constructor(public status: number, public detail: unknown) {
    super(typeof detail === "object" && detail && "message" in detail ? String((detail as { message: string }).message)
      : typeof detail === "string" ? detail : `HTTP ${status}`);
  }
  get code(): string | undefined {
    return typeof this.detail === "object" && this.detail && "code" in this.detail ? String((this.detail as { code: string }).code) : undefined;
  }
}
export async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) throw new ApiError(res.status, res.statusText);
  return res.json() as Promise<T>;
}

const READ_ONLY = "This browser demo is a read-only snapshot of the live demo, so actions that change data are switched off. The full workflow runs in the one-click Codespaces demo (link in the banner).";
const later = <T,>(fn: () => T, ms = 120) => new Promise<T>((res, rej) => setTimeout(() => { try { res(fn()); } catch (e) { rej(e); } }, ms));

function recorded<T>(method: string, path: string): T {
  const r = lookup(method, path);
  if (!r) throw new ApiError(404, "Not part of the recorded demo data.");
  if (r.status >= 400) throw new ApiError(r.status, (r.body as { detail?: unknown })?.detail ?? r.body);
  return r.body as T;
}

const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
function simulate(body: { feature_keys: string[]; window: number; migration_success: number; one_off_migration_cost: number }): SimulationResult {
  const sims = simulations();
  const singles = body.feature_keys.map((k) => {
    const r = sims[`${body.window}:${k}`];
    if (!r) throw new ApiError(404, `No recorded data for ${k}`);
    if (r.status >= 400) throw new ApiError(r.status, (r.body as { detail?: unknown }).detail);
    return r.body as SimulationResult;
  });
  if (!(body.migration_success >= 0 && body.migration_success <= 1)) throw new ApiError(422, "migration_success must be within [0, 1]");
  const features = singles.flatMap((s) => s.features);
  const hours = features.reduce((a, f) => a + f.reclaimed_hours_month, 0);
  const cost = features.reduce((a, f) => a + f.avoidable_cost_month, 0);
  const ref = singles.find((s) => s.fte_reclaimed > 0);
  const fteHours = ref ? ref.reclaimed_hours_month / ref.fte_reclaimed : 112;
  const accts = new Map<string, SimulationResult["accounts"][number]>();
  for (const s of singles) for (const a of s.accounts) {
    const prev = accts.get(a.account_id);
    accts.set(a.account_id, prev ? { ...prev, churn_risk: Math.max(prev.churn_risk, a.churn_risk), features: [...new Set([...prev.features, ...a.features])].sort() } : { ...a });
  }
  const list = [...accts.values()];
  const loss = list.reduce((s, a) => s + a.arr_usd * a.churn_risk * (1 - body.migration_success), 0);
  return {
    features, reclaimed_hours_month: round(hours, 1), fte_reclaimed: fteHours ? round(hours / fteHours, 2) : 0,
    avoidable_cost_month: round(cost), avoidable_cost_year: round(cost * 12), accounts_affected: list.length,
    arr_touched: round(list.reduce((s, a) => s + a.arr_usd, 0)), expected_arr_loss: round(loss),
    one_off_migration_cost: round(body.one_off_migration_cost), net_annual_impact: round(cost * 12 - loss - body.one_off_migration_cost),
    migration_success_assumed: body.migration_success, accounts: list.sort((a, b) => b.arr_usd - a.arr_usd),
    period: singles[0]?.period ?? "",
  };
}

export const apiGet = <T,>(path: string) => later(() => recorded<T>("GET", path), 60);
export const apiPost = <T,>(path: string, body?: unknown) => later<T>(() => {
  if (path === "/api/v1/simulate") return simulate(body as Parameters<typeof simulate>[0]) as T;
  if (path === "/api/v1/zombie-guard/preview") {
    const rec = lookup("POST", path) as { body: unknown; request: { paths: string[] } } | undefined;
    const asked = ((body as { paths: string[] })?.paths ?? []).join("\n").trim();
    if (rec && asked === rec.request.paths.join("\n")) return rec.body as T;
    throw new ApiError(400, "The browser demo has the bot's answer for the example paths. Restore the example to see it.");
  }
  throw new ApiError(403, READ_ONLY);
});
export const apiPut = <T,>(_p: string, _b?: unknown) => later<T>(() => { throw new ApiError(403, READ_ONLY); });
export const apiPatch = apiPut;
