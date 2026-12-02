"use client";

import React, { useEffect, useState } from "react";

export default function CompactPageHeader({
  eyebrow = "SBM Tunisie · ErgoAI TMS",
  title = "Executive Ergonomics Intelligence",
  subtitle = "Analyse vidéo, risques biomécaniques, écarts prescrit/réel et actions de prévention.",
  risk = 82,
  confidence = 91,
  fatigue = 68,
  status = "LIVE",
  actions,
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const riskTone =
    risk >= 75
      ? "bg-rose-50 text-rose-700 border-rose-200"
      : risk >= 55
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";

  return (
    <header
      className={[
        "sticky top-0 z-50 border-b backdrop-blur-2xl transition-all duration-300",
        scrolled
          ? "border-slate-200/80 bg-white/92 shadow-[0_12px_35px_rgba(15,23,42,0.10)]"
          : "border-transparent bg-white/78",
      ].join(" ")}
    >
      <div
        className={[
          "mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-5 transition-all duration-300",
          scrolled ? "min-h-[62px] py-2" : "min-h-[88px] py-4",
        ].join(" ")}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white shadow-xl sm:flex">
            AI
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-4 ring-white" />
          </div>

          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2">
              <span className="truncate text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">
                {eyebrow}
              </span>

              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700 md:inline-flex">
                {status}
              </span>
            </div>

            <h1
              className={[
                "truncate font-black tracking-tight text-slate-950 transition-all duration-300",
                scrolled ? "text-lg md:text-xl" : "text-xl md:text-3xl",
              ].join(" ")}
            >
              {title}
            </h1>

            {!scrolled && (
              <p className="mt-1 max-w-4xl truncate text-sm font-medium text-slate-600">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <MetricPill label="Risque" value={`${risk}%`} tone={riskTone} />
          <MetricPill label="Confiance" value={`${confidence}%`} tone="bg-sky-50 text-sky-700 border-sky-200" />
          <MetricPill label="Fatigue" value={`${fatigue}%`} tone="bg-violet-50 text-violet-700 border-violet-200" />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {actions ?? (
            <>
              <button className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-black text-slate-700 shadow-sm transition hover:bg-slate-50 md:inline-flex">
                Export
              </button>

              <button className="rounded-xl bg-slate-950 px-3 py-2 text-xs font-black text-white shadow-md transition hover:bg-slate-800">
                Nouvelle analyse
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function MetricPill({ label, value, tone }) {
  return (
    <div className={`rounded-2xl border px-3 py-2 shadow-sm ${tone}`}>
      <div className="text-[10px] font-black uppercase tracking-wide opacity-70">
        {label}
      </div>
      <div className="text-sm font-black">{value}</div>
    </div>
  );
}