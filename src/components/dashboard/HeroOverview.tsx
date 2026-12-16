"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronRight,
  Siren,
  CheckCircle2,
  Boxes,
  Activity,
  Truck,
  FileText,
  TriangleAlert,
  MapPin,
} from "lucide-react";
import { formatPercent } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

export function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[22px] bg-white/70 border border-white/90 shadow-soft backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  href,
  hint,
}: {
  title: string;
  href?: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h3>
        {hint && <p className="text-[11px] text-ink-muted mt-0.5">{hint}</p>}
      </div>
      {href && (
        <Link
          href={href}
          title={`Open ${title}`}
          className="w-8 h-8 -mt-1 -mr-1 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-white transition-colors"
        >
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

/** Semicircle gauge (0–100). */
export function SemiGauge({
  value,
  label,
  unit = "%",
  variant = "sage",
  ticks = [0, 20, 40, 60, 80, 100],
}: {
  value: number;
  label?: string;
  unit?: string;
  variant?: "sage" | "rose";
  ticks?: number[];
}) {
  const v = Math.max(0, Math.min(100, value || 0));
  const R = 78;
  const cx = 110;
  const cy = 104;
  const polar = (pct: number, r = R) => {
    const a = Math.PI - (pct / 100) * Math.PI;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };
  const arc = (from: number, to: number, r = R) => {
    const [x1, y1] = polar(from, r);
    const [x2, y2] = polar(to, r);
    return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 50 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const id = React.useId().replace(/:/g, "");
  const [kx, ky] = polar(v, R);

  return (
    <svg viewBox="0 -10 220 134" className="w-full h-auto" role="img" aria-label={`${label ?? ""} ${v}${unit}`}>
      <defs>
        <linearGradient id={`g-${id}`} x1="0" x2="1" y1="0" y2="0">
          {variant === "sage" ? (
            <>
              <stop offset="0%" stopColor="#c9d6cf" />
              <stop offset="100%" stopColor="#7f9c8f" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#f7d3dc" />
              <stop offset="100%" stopColor="#e9879f" />
            </>
          )}
        </linearGradient>
        <radialGradient id={`rg-${id}`} cx="50%" cy="100%" r="70%">
          <stop offset="0%" stopColor={variant === "sage" ? "#eef3f0" : "#fde7ee"} stopOpacity="1" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft glow fill */}
      <path d={`${arc(0, 100, R - 12)} L ${cx} ${cy} Z`} fill={`url(#rg-${id})`} />

      {/* track + value */}
      <path d={arc(0, 100)} fill="none" stroke="#e4e9e6" strokeWidth={16} strokeLinecap="round" />
      {v > 0.5 && (
        <path d={arc(0, v)} fill="none" stroke={`url(#g-${id})`} strokeWidth={16} strokeLinecap="round" />
      )}

      {/* minor ticks */}
      {Array.from({ length: 41 }).map((_, i) => {
        const p = i * 2.5;
        const [x1, y1] = polar(p, R - 13);
        const [x2, y2] = polar(p, R - (i % 4 === 0 ? 19 : 16));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c3cbc7" strokeWidth={0.8} />;
      })}

      {/* knob */}
      <circle cx={kx} cy={ky} r={5} fill="#ffffff" stroke={variant === "sage" ? "#6d8b7e" : "#df6f8c"} strokeWidth={2} />

      {/* tick labels */}
      {ticks.map((t) => {
        const [x, y] = polar(t, R + 22);
        return (
          <text key={t} x={x} y={y + 3} fontSize={9} textAnchor="middle" fill="#8a9396">
            {t}
          </text>
        );
      })}

      <text x={cx} y={cy - 8} textAnchor="middle" fontSize={30} fontWeight={500} fill="#1c2226" letterSpacing="-0.5">
        {v.toFixed(1)}
      </text>
      <text x={cx} y={cy + 9} textAnchor="middle" fontSize={10} fill="#6b7479">
        {label ?? unit}
      </text>
    </svg>
  );
}

function Pill({ tone, children }: { tone: "teal" | "coral" | "sage" | "slate"; children: React.ReactNode }) {
  const map = {
    teal: "bg-cyan-700 text-white",
    coral: "bg-red-500 text-white",
    sage: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    slate: "bg-slate-100 text-ink-soft border border-slate-200",
  } as const;
  return <span className={`chip px-3 py-1 ${map[tone]}`}>{children}</span>;
}

function Bar({
  label,
  value,
  gradient,
  marker,
  warn,
}: {
  label: string;
  value: number;
  gradient: string;
  marker?: number;
  warn?: boolean;
}) {
  return (
    <div>
      <div className="relative h-3.5 rounded-[5px] bg-slate-200/60 overflow-visible">
        <div className={`h-full rounded-[5px] ${gradient} transition-all duration-700`} style={{ width: `${Math.max(2, value)}%` }} />
        {marker !== undefined && (
          <span className="absolute -top-1 bottom-[-4px] w-[2px] bg-ink/70 rounded" style={{ left: `${marker}%` }} />
        )}
        {warn && (
          <span
            className="absolute -top-2.5 w-5 h-5 rounded-md bg-red-500 text-white flex items-center justify-center shadow-soft"
            style={{ left: `calc(${Math.max(2, value)}% - 10px)` }}
            title="Behind schedule"
          >
            <TriangleAlert className="w-3 h-3" />
          </span>
        )}
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted">
        <span>{label}</span>
        <span className="text-ink font-medium tabular-nums">{formatPercent(value)}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Annotated plant render (reference-style callouts)                  */
/* ------------------------------------------------------------------ */

// Coordinates are percentages of the 16:9 render (public/images/plant-3d-render.jpg)
const CALLOUTS = [
  { label: "HRSG & Main Stack", dot: [55.3, 13], tag: [49, 5], align: "right" },
  { label: "Gas Turbine Air Intake", dot: [37.5, 34], tag: [24, 14], align: "right" },
  { label: "Raw / Fire Water Tanks", dot: [70.5, 27], tag: [72, 8], align: "left" },
  { label: "Cooling Water System", dot: [78, 36], tag: [84, 22], align: "left" },
  { label: "Steam Turbine Hall", dot: [63.5, 44], tag: [82, 52], align: "left" },
  { label: "220 kV Switchyard", dot: [31, 55], tag: [21, 70], align: "right" },
  { label: "Generator Step-up Transformers", dot: [52.5, 58], tag: [44, 86], align: "right" },
] as const;

export function AnnotatedPlant({
  alert,
}: {
  alert?: { title: string; message: string; href: string } | null;
}) {
  return (
    <div className="relative w-full aspect-[16/9] rounded-[28px] overflow-hidden bg-slate-200 shadow-float border border-white/90 group">
      <Image
        src="/images/plant-3d-render.jpg"
        alt="Sahasdhanvi 350 MW Combined Cycle Power Plant – 3D render"
        fill
        priority
        sizes="(min-width: 1280px) 1100px, 100vw"
        className="object-cover saturate-[0.85] contrast-[0.98]"
      />
      {/* Soft light wash so labels stay readable, like a studio render */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/0 to-white/10 pointer-events-none" />

      {/* leader lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        {CALLOUTS.map((c) => (
          <line
            key={c.label}
            x1={c.dot[0]}
            y1={c.dot[1]}
            x2={c.tag[0]}
            y2={c.tag[1]}
            stroke="rgba(28,34,38,0.55)"
            strokeWidth={0.6}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {/* dots */}
      {CALLOUTS.map((c) => (
        <span
          key={`d-${c.label}`}
          className="absolute w-2 h-2 -ml-1 -mt-1 rounded-full bg-white ring-2 ring-ink/60 pointer-events-none"
          style={{ left: `${c.dot[0]}%`, top: `${c.dot[1]}%` }}
        />
      ))}

      {/* labels */}
      {CALLOUTS.map((c) => (
        <span
          key={`t-${c.label}`}
          className={`absolute hidden md:block -translate-y-1/2 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur text-[11px] font-medium text-ink shadow-pill whitespace-nowrap ${
            c.align === "right" ? "-translate-x-full" : ""
          }`}
          style={{ left: `${c.tag[0]}%`, top: `${c.tag[1]}%` }}
        >
          {c.label}
        </span>
      ))}

      {/* highlighted alert callout */}
      {alert && (
        <>
          <Link
            href={alert.href}
            className="absolute right-4 bottom-4 max-w-[340px] rounded-xl border border-red-300 bg-red-50/90 backdrop-blur px-3.5 py-2.5 shadow-float hover:bg-red-50 transition-colors"
          >
            <span className="flex items-start gap-2.5">
              <span className="relative mt-1 w-2.5 h-2.5 shrink-0 rounded-full bg-red-500"><span className="absolute inset-0 rounded-full bg-red-500 animate-pulse-ring" /></span>
              <span className="flex flex-col">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-red-600">{alert.title}</span>
                <span className="text-[12px] text-red-700/90 leading-snug">{alert.message}</span>
              </span>
            </span>
          </Link>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Left floating status card                                          */
/* ------------------------------------------------------------------ */

export function SiteStatusCard({
  kpis,
  delayedItems,
}: {
  kpis: any;
  delayedItems: any[];
}) {
  const c = kpis?.construction ?? {};
  const d = kpis?.deliverables ?? {};
  const top = delayedItems?.[0];

  return (
    <GlassCard className="p-3 flex flex-col">
      <Link href="/plant/plot-plan" className="relative block h-40 rounded-2xl overflow-hidden bg-white group" title="Open the plot plan map">
        <Image
          src="/images/plot-plan.jpg"
          alt="Plot plan"
          fill
          sizes="320px"
          className="object-cover grayscale-[35%] opacity-90 transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-[46%] top-[44%] -translate-x-1/2 -translate-y-full text-red-500 drop-shadow">
          <MapPin className="w-6 h-6 fill-red-500/20" />
        </span>
        <span className="absolute bottom-2 left-2 chip bg-white/90 text-ink-soft shadow-pill">Site plot plan</span>
      </Link>

      <div className="px-2 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-ink tracking-tight">High-risk alarms</h3>
          <Link href="/plant/construction-items" className="text-[11px] text-ink-muted hover:text-ink flex items-center gap-0.5">
            View all <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {top ? (
          <Link
            href={`/plant/construction-items/${top.itemNumber}`}
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 px-3 py-2.5 hover:bg-red-50 transition-colors"
          >
            <Siren className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span className="flex-1 text-[12px] leading-snug text-red-700">
              <strong className="font-semibold">#{top.itemNumberFormatted} {top.name}</strong> is delayed at{" "}
              {formatPercent(top.overallProgress)} progress.
              {delayedItems.length > 1 && <span className="block text-red-600/80">+{delayedItems.length - 1} more delayed item{delayedItems.length > 2 ? "s" : ""}</span>}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-red-500 shrink-0" />
          </Link>
        ) : (
          <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12px] text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> No delayed equipment. All packages on schedule.
          </div>
        )}

        <h3 className="mt-6 text-[15px] font-semibold text-ink tracking-tight">Progress information</h3>
        <div className="mt-3 space-y-4">
          <Bar label="Construction (71 items)" value={c.overallProgress ?? 0} gradient="bg-gradient-to-r from-cyan-300 to-cyan-600" marker={c.overallProgress} />
          <Bar label="Engineering deliverables" value={d.overallProgress ?? 0} gradient="bg-gradient-to-r from-red-200 to-red-400" marker={d.overallProgress} />
        </div>
      </div>
    </GlassCard>
  );
}

/* ------------------------------------------------------------------ */
/*  Bottom summary row (4 cards)                                       */
/* ------------------------------------------------------------------ */

function Stat({ value, unit, label, tone = "teal" }: { value: React.ReactNode; unit?: string; label: string; tone?: "teal" | "coral" }) {
  return (
    <div>
      <div className="flex items-center gap-1.5">
        <span className="text-[26px] leading-none font-medium tracking-tight text-ink tabular-nums">{value}</span>
        {unit && <span className="text-[12px] text-ink-muted">{unit}</span>}
        <span className={`w-4 h-4 rounded-full flex items-center justify-center ${tone === "teal" ? "bg-cyan-700" : "bg-red-500"} text-white`}>
          <ArrowUpRight className="w-2.5 h-2.5" />
        </span>
      </div>
      <div className="text-[11px] text-ink-muted mt-1">{label}</div>
    </div>
  );
}

function Row({ icon: Icon, label, children }: { icon: any; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-200/60 last:border-0">
      <span className="flex items-center gap-2.5 text-[12px] text-ink-soft">
        <Icon className="w-4 h-4 text-ink-muted" strokeWidth={1.6} />
        {label}
      </span>
      <span className="text-[12px] font-semibold text-ink">{children}</span>
    </div>
  );
}

export function SummaryRow({ kpis, delayedCount }: { kpis: any; delayedCount: number }) {
  const c = kpis?.construction ?? {};
  const d = kpis?.deliverables ?? {};
  const p = kpis?.procurement ?? {};
  const depts = [
    { name: "Civil", weight: "35%", value: c.civilProgress ?? 0, gradient: "bg-gradient-to-r from-amber-100 to-amber-300", href: "/departments/civil" },
    { name: "Mechanical", weight: "40%", value: c.mechanicalProgress ?? 0, gradient: "bg-gradient-to-r from-cyan-200 to-cyan-500", href: "/departments/mechanical" },
    { name: "Electrical", weight: "25%", value: c.electricalProgress ?? 0, gradient: "bg-gradient-to-r from-violet-200 to-violet-400", href: "/departments/electrical" },
  ];
  const lowest = depts.reduce((a, b) => (b.value < a.value ? b : a), depts[0]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Overview */}
      <GlassCard className="p-5">
        <CardHeader title="Overview" href="/reports" hint="Overall physical construction" />
        <div className="mt-3 grid grid-cols-[auto_1fr] items-end gap-3">
          <div className="space-y-5 pb-1">
            <Stat value={c.completedItems ?? 0} unit={`/ ${c.totalItems ?? 71}`} label="Items completed" />
            <Stat value={c.inProgressItems ?? 0} unit="items" label="In progress" />
          </div>
          <SemiGauge value={c.overallProgress ?? 0} label="% complete" />
        </div>
      </GlassCard>

      {/* Equipment information */}
      <GlassCard className="p-5">
        <CardHeader title="Equipment information" href="/plant/construction-items" hint="71 construction packages" />
        <div className="mt-2">
          <Row icon={Boxes} label="Construction items">{c.totalItems ?? 71}</Row>
          <Row icon={Activity} label="Project status">
            <Pill tone="teal">{(c.overallProgress ?? 0) >= 100 ? "Completed" : "In progress"}</Pill>
          </Row>
          <Row icon={TriangleAlert} label="Delayed packages">
            {delayedCount > 0 ? <Pill tone="coral">Attention ({delayedCount})</Pill> : <Pill tone="sage">None</Pill>}
          </Row>
          <Row icon={Truck} label="Delivered to site">
            <span className="tabular-nums">
              {p.deliveredToSite ?? 0}
              <span className="text-ink-muted font-normal"> / {p.total ?? 0}</span>
            </span>
          </Row>
        </div>
      </GlassCard>

      {/* Department progress */}
      <GlassCard className="p-5">
        <CardHeader title="Department progress" href="/departments/civil" hint="Weighted construction share" />
        <div className="mt-5 space-y-6">
          {depts.map((dep) => (
            <Link key={dep.name} href={dep.href} className="block group">
              <div className="relative h-3.5 rounded-[5px] bg-slate-200/60">
                <div className={`h-full rounded-[5px] ${dep.gradient} transition-all duration-700`} style={{ width: `${Math.max(2, dep.value)}%` }} />
                {dep.name === lowest.name && delayedCount > 0 && (
                  <span
                    className="absolute -top-2.5 w-5 h-5 rounded-md bg-red-500 text-white flex items-center justify-center shadow-soft"
                    style={{ left: `calc(${Math.max(2, dep.value)}% - 10px)` }}
                    title="Lowest progress – review recommended"
                  >
                    <TriangleAlert className="w-3 h-3" />
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className="text-ink-muted group-hover:text-ink">
                  {dep.name} <span className="text-ink-faint">· weight {dep.weight}</span>
                </span>
                <span className="text-ink font-medium tabular-nums">{formatPercent(dep.value)}</span>
              </div>
            </Link>
          ))}
        </div>
      </GlassCard>

      {/* Deliverables */}
      <GlassCard className="p-5">
        <CardHeader title="Engineering deliverables" href="/deliverables/civil" hint={`${d.totalDeliverables ?? 0} documents tracked`} />
        <div className="mt-1 px-4">
          <SemiGauge value={d.overallProgress ?? 0} label="% progress" variant="rose" ticks={[0, 25, 50, 75, 100]} />
        </div>
        <div className="mt-1 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-[17px] font-medium text-ink tabular-nums">{d.approvedDocs ?? 0}</div>
            <div className="text-[10px] text-ink-muted">Approved</div>
          </div>
          <div>
            <div className="text-[17px] font-medium text-ink tabular-nums">{d.underReviewDocs ?? 0}</div>
            <div className="text-[10px] text-ink-muted">Under review</div>
          </div>
          <div>
            <div className={`text-[17px] font-medium tabular-nums ${(d.revisionReqDocs ?? 0) > 0 ? "text-red-600" : "text-ink"}`}>
              {d.revisionReqDocs ?? 0}
            </div>
            <div className="text-[10px] text-ink-muted">Revision req.</div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

/* Section heading used between dashboard blocks */
export function SectionHeading({
  icon: Icon = FileText,
  title,
  description,
  action,
}: {
  icon?: any;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-white/70 border border-white shadow-pill flex items-center justify-center text-cyan-600">
          <Icon className="w-4 h-4" strokeWidth={1.8} />
        </span>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
          {description && <p className="text-[12px] text-ink-muted">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
