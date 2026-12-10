// The live demo's API answers, recorded by scripts/capture_demo_api.py in the FeatureLedger repo.
type Rec = { status: number; body: unknown };
let data: Record<string, unknown> = {};
export async function loadSnapshot() {
  const r = await fetch("api.json");
  data = await r.json();
}
export function lookup(method: string, path: string): Rec | undefined {
  return data[`${method} ${path}`] as Rec | undefined;
}
export function simulations(): Record<string, Rec> { return (data.simulate ?? {}) as Record<string, Rec>; }
