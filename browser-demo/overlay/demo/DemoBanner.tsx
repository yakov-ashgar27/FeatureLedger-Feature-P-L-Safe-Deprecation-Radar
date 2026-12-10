export function DemoBanner() {
  return (
    <div className="z-20 flex lg:sticky lg:top-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#e9d9a8] bg-[#fff8e3] px-6 py-2 text-sm print:hidden" data-testid="demo-banner">
      <span className="rounded-full bg-[#1d1d1b] px-2 py-0.5 text-[11px] font-medium text-white">LIVE DEMO</span>
      <span className="text-xs text-ink-2 sm:text-sm">The real FeatureLedger dashboard on Acme Cloud sample data, recorded from the live demo. Browse every page, open any feature and run the what-if simulator.</span>
      <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs lg:ml-auto">
        <a className="underline decoration-[#c9b77a] underline-offset-2 hover:text-ink" href="https://codespaces.new/yakov-ashgar27/FeatureLedger-Feature-P-L-Safe-Deprecation-Radar?quickstart=1">Full stack with write actions (Codespaces)</a>
        <a className="underline decoration-[#c9b77a] underline-offset-2 hover:text-ink" href="https://github.com/yakov-ashgar27/FeatureLedger-Feature-P-L-Safe-Deprecation-Radar">Source code</a>
        <a className="underline decoration-[#c9b77a] underline-offset-2 hover:text-ink" href="https://yakov-ashgar27.github.io/#projects">← Portfolio</a>
      </span>
    </div>
  );
}
