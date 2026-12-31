import { ComponentsPage } from "@/features/smlee-comparison/components/page"
import { section } from "@/features/smlee/docs/metadata"

export const metadata = section(
  "컴포넌트",
  "/components",
  "버튼, 스위치, 음량 슬라이더를 직접 조작하고 상태에 따른 변화를 살펴보세요."
)

export default function Page() {
  return <ComponentsPage />
}
