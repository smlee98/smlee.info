import { SegmentComparison } from "@/features/smlee-comparison/segment/comparison"

export const metadata = {
  title: "SMLEE 분할 선택",
  robots: { index: false, follow: false },
}

export default function Page() {
  return <SegmentComparison />
}
