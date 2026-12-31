import { NotificationComparison } from "@/features/smlee-comparison/notifications/comparison"

export const metadata = {
  title: "SMLEE 알림 설정",
  robots: { index: false, follow: false },
}

export default function Page() {
  return <NotificationComparison />
}
