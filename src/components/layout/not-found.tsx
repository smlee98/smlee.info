import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/base/ui/button"

export function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center py-6">
      <section className="flex flex-col items-center gap-6 px-4 text-center">
        <p
          className="font-mono text-6xl font-medium text-muted-foreground"
          aria-hidden
        >
          404
        </p>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">페이지를 찾지 못했어요</h1>
          <p className="text-sm text-muted-foreground">
            주소를 다시 확인하거나 홈에서 찾아보세요.
          </p>
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={
            <Link href="/">
              홈으로 돌아가기
              <ArrowRightIcon />
            </Link>
          }
        />
      </section>
    </div>
  )
}
