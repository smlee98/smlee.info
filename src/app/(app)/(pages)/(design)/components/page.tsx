import { ComponentsPage } from "@/features/smlee-comparison/components/page"
import { section } from "@/features/smlee/docs/metadata"

export const metadata = section(
  "컴포넌트",
  "/components",
  "기본 조작부터 차트와 지도까지 열두 그룹의 컴포넌트를 미리 보고 상세 예제와 코드를 살펴보세요."
)

export default function Page() {
  return <ComponentsPage />
}
