import { CareerOverviewDrawing } from "./career-overview-drawing"
import {
  CAREER_OVERVIEW_CHART as chart,
  type PortfolioCareerOverview as Overview,
} from "./portfolio-career-overview-layout"

export function PortfolioCareerOverview({ overview }: { overview: Overview }) {
  return (
    <section
      id="career-timeline"
      className="mt-6 scroll-mt-20 break-inside-avoid rounded-lg border border-zinc-200 p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-sm font-semibold">경력 노선도</h2>
        <p className="text-xs text-zinc-600">
          {overview.employment.label} ·{" "}
          <span className="font-mono tabular-nums">
            {overview.employment.period}
          </span>
        </p>
      </div>

      <div className="relative mt-2 h-28 sm:h-32" aria-hidden="true">
        <svg
          viewBox={chart.viewBox}
          preserveAspectRatio="none"
          className="block size-full"
        >
          <CareerOverviewDrawing overview={overview} />
        </svg>
        {overview.years.map(({ year, x }) => (
          <span
            key={year}
            className="absolute top-0 -translate-x-1/2 font-mono text-[9px] leading-none text-zinc-600 sm:text-[10px]"
            style={{ left: `${(x / chart.width) * 100}%` }}
          >
            {year}
          </span>
        ))}
        {overview.routes.map(({ id, number, color, y }) => (
          <span
            key={id}
            className="absolute left-0 -translate-y-1/2 font-mono text-[10px] leading-none font-semibold"
            style={{ color, top: `${(y / chart.height) * 100}%` }}
          >
            {number}
          </span>
        ))}
      </div>

      <ul
        className="grid gap-x-5 gap-y-2 border-t border-zinc-200 pt-2 sm:grid-cols-2"
        role="list"
      >
        {overview.routes.map(({ id, title, number, color, projects }) => (
          <li key={id} className="min-w-0">
            <p className="flex items-baseline gap-2 text-xs font-semibold">
              <span className="font-mono" style={{ color }}>
                {number}
              </span>
              {title}
            </p>
            <p className="mt-0.5 pl-5.5 text-[11px] leading-relaxed break-keep text-zinc-600">
              {projects.join(" · ")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
