import { Guide } from "@/features/smlee-comparison/guide/guide"
import { base } from "@/features/smlee-comparison/guide/topics"
import { section } from "@/features/smlee/docs/metadata"

export const metadata = section(
  "디자인 기준",
  base,
  "SMLEE의 색과 글자, 움직임을 살펴보고 화면에 어떻게 적용하는지 알아보세요."
)

export default function Page() {
  return <Guide />
}
