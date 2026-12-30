import type { ChartTooltipProps } from "@/components/ui/chart"

export const chartValueSpace =
  "border-0! bg-transparent! p-0! [&_figcaption]:text-sm [&_[role=group]]:pt-12 [&_[role=status]]:inset-x-2! [&_[role=status]]:top-1.5 [&_[role=status]]:max-w-full"

// The circular plots share a 292 × 160 viewBox. Position the label relative
// to that plot, keeping the reserved value row above it out of the calculation.
export const chartSelectionSpace =
  "[&_[role=group]]:@container [&_[role=group]]:before:pointer-events-none [&_[role=group]]:before:absolute [&_[role=group]]:before:inset-x-0 " +
  "[&_[role=group]]:before:top-[calc(50%+1.5rem-4.5cqw)] [&_[role=group]]:before:-translate-y-1/2 " +
  "[&_[role=group]]:before:text-center [&_[role=group]]:before:text-[max(10px,3.4cqw)] [&_[role=group]]:before:font-semibold [&_[role=group]]:before:text-muted-foreground " +
  "[&_[role=group]]:before:content-[var(--chart-selection)] [&_svg>text]:translate-y-[var(--chart-offset,0px)]"

export function ChartValues({ label, items }: ChartTooltipProps) {
  const difference =
    items.length === 2 && items.every((item) => item.value.endsWith("명"))
      ? Number(items[0].value.replace(/[,명]/g, "")) -
        Number(items[1].value.replace(/[,명]/g, ""))
      : NaN
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] tabular-nums">
      <strong className="font-semibold">{label}</strong>
      {items.map(({ label, value, color }) => (
        <span key={label} className="inline-flex items-center gap-1">
          <span
            className="size-2 rounded-full"
            data-slot="chart-key"
            style={{ background: color }}
          />
          {label} <strong className="font-semibold">{value}</strong>
        </span>
      ))}
      {Number.isFinite(difference) && (
        <strong className="font-medium">
          변화 {difference.toLocaleString("ko-KR", { signDisplay: "always" })}명
        </strong>
      )}
    </div>
  )
}
