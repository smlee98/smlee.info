"use client"

import { ActivityReport } from "@/components/sml/activity-report"

export {
  analyticsPeriods,
  analyticsSummary,
  closestPeriodPoint,
  type Metric,
  type AnalyticsPeriod,
} from "@/components/sml/activity-report"
export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof ActivityReport>>,
    "initial"
  > = {}
) {
  return <ActivityReport {...props} />
}
