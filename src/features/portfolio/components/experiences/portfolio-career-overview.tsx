import { RAG_CAREER_STAGES, RPA_TO_WEB_STORY } from "../../data/projects"
import { CareerOverviewDrawing } from "./career-overview-drawing"
import {
  CAREER_OVERVIEW_CHART as chart,
  type PortfolioCareerOverview as Overview,
} from "./portfolio-career-overview-layout"

export function PortfolioCareerOverview({ overview }: { overview: Overview }) {
  return (
    <section
      id="career-timeline"
      aria-labelledby="portfolio-career-title"
      className="mt-10 scroll-mt-20 sm:mt-12"
    >
      <h2
        id="portfolio-career-title"
        className="border-b border-zinc-200 pb-2 text-xs font-semibold tracking-widest text-zinc-500"
      >
        경력 노선도
      </h2>

      <div
        className="relative mt-5 h-36 break-inside-avoid sm:mt-6 sm:h-40"
        aria-hidden="true"
      >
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
        <span
          className="absolute left-0 -translate-y-1/2 text-[9px] leading-none font-semibold text-zinc-600"
          style={{ top: `${(overview.employment.y / chart.height) * 100}%` }}
        >
          재직
        </span>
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

      <div className="mt-5 break-inside-avoid sm:mt-7">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-sm font-semibold">
            {overview.employment.label} 재직
          </h3>
          <span className="font-mono text-xs text-zinc-600 tabular-nums">
            {overview.employment.period}
          </span>
        </div>
        <ul className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2" role="list">
          {overview.employmentRoutes.map((route) => (
            <RouteLegend key={route.id} route={route} />
          ))}
        </ul>
      </div>
      {overview.personalRoutes.length > 0 && (
        <ul className="mt-4 border-t border-zinc-200 pt-3" role="list">
          {overview.personalRoutes.map((route) => (
            <RouteLegend key={route.id} route={route} />
          ))}
        </ul>
      )}
      <div className="mt-7 space-y-3 text-sm leading-relaxed text-zinc-600 sm:mt-9">
        <p>{RPA_TO_WEB_STORY}</p>
        {Object.entries(RAG_CAREER_STAGES).map(([stage, story]) => (
          <p key={stage}>{story}</p>
        ))}
      </div>
    </section>
  )
}

function RouteLegend({ route }: { route: Overview["routes"][number] }) {
  const { title, number, color, projects } = route
  return (
    <li className="min-w-0">
      <p className="flex items-baseline gap-2 text-sm font-semibold break-keep">
        <span className="font-mono" style={{ color }}>
          {number}
        </span>
        {title}
      </p>
      <p className="mt-1 pl-6 text-xs leading-relaxed break-keep text-zinc-600">
        {projects.join(" · ")}
      </p>
    </li>
  )
}
