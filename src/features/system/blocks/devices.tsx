"use client"

import { useId, useRef, useState } from "react"
import { Laptop, Monitor, ShieldCheck, Smartphone, Tablet } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

const icons = {
  phone: Smartphone,
  tablet: Tablet,
  laptop: Laptop,
  desktop: Monitor,
}
export type Session = {
  id: string
  name: string
  kind: keyof typeof icons
  activity: string
}
const sessions: Session[] = [
  {
    id: "studio",
    name: "MacBook Pro",
    kind: "laptop",
    activity: "서울 · Safari",
  },
  {
    id: "mobile",
    name: "iPhone 16",
    kind: "phone",
    activity: "서울 · 12분 전",
  },
  {
    id: "office",
    name: "Windows PC",
    kind: "desktop",
    activity: "판교 · 어제",
  },
  { id: "pad", name: "iPad Air", kind: "tablet", activity: "서울 · 5일 전" },
]
type Props = {
  current?: Session
  others?: Session[]
  onRevoke?: (id: string) => Promise<void> | void
}

export default function Example({
  current = sessions[0],
  others = sessions.slice(1),
  onRevoke,
}: Props = {}) {
  const id = useId()
  const title = useRef<HTMLHeadingElement>(null)
  const [devices] = useState(() => others.filter((d) => d.id !== current.id))
  const [revoked, setRevoked] = useState<string[]>([])
  const [target, setTarget] = useState<Session>()
  const { pending, run } = useSingleRequest()
  const list = useRef<HTMLUListElement>(null)
  const nextFocus = useRef<HTMLElement | null>(null)
  const [failed, setFailed] = useState(false)
  const Here = icons[current.kind]
  async function revoke(device: Session) {
    if (pending || device.id === current.id) return
    setFailed(false)
    const result = await run(() => onRevoke?.(device.id))
    if (!result) return
    if (!result.ok) {
      setFailed(true)
      return
    }
    const index = devices.indexOf(device)
    const actions =
      list.current?.querySelectorAll<HTMLButtonElement>("li > button")
    nextFocus.current =
      actions?.[index + 1] ?? actions?.[index - 1] ?? title.current
    setRevoked((previous) => [...previous, device.id])
    setTarget(undefined)
    toast.success(device.name + "에서 로그아웃했어요.")
  }
  return (
    <section
      data-block-preview="devices"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[34rem] min-w-0 py-5 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <h3
          ref={title}
          tabIndex={-1}
          id={id}
          className="text-base/6 font-semibold tracking-tight outline-none"
        >
          로그인한 기기
        </h3>
        <span className="text-[13px] font-medium text-muted-foreground tabular-nums">
          {devices.length + 1 - revoked.length}대
        </span>
      </header>
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-primary pb-4">
        <Here
          aria-hidden
          className="size-6 text-(--ui-secondary-fg,var(--foreground)) @max-[16rem]:hidden"
        />
        <div className="min-w-0 flex-1 basis-24 wrap-anywhere">
          <p className="text-xl font-semibold">{current.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {current.activity}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <ShieldCheck aria-hidden size={15} />이 기기
        </span>
      </div>
      <ul ref={list} className="mt-1 divide-y divide-border/60">
        {devices.map((device) => {
          const Icon = icons[device.kind]
          return (
            <li
              key={device.id}
              className="flex flex-wrap items-center gap-2.5 py-4"
            >
              <Icon
                aria-hidden
                className="mx-1.5 size-5 shrink-0 text-muted-foreground @max-[15rem]:hidden"
              />
              <div className="min-w-0 flex-1 wrap-anywhere">
                <p className="font-medium">{device.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {device.activity}
                </p>
              </div>
              {revoked.includes(device.id) ? (
                <div className="grid justify-items-end gap-1">
                  <span role="status" className="text-muted-foreground">
                    로그아웃됨
                  </span>
                  {!onRevoke ? (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        setRevoked((previous) =>
                          previous.filter((id) => id !== device.id)
                        )
                      }
                    >
                      되돌리기
                    </Button>
                  ) : (
                    <span className="text-xs">기기에서 다시 로그인하세요.</span>
                  )}
                </div>
              ) : (
                <AlertDialog
                  open={target?.id === device.id}
                  onOpenChange={(open) => {
                    if (!pending) {
                      setTarget(open ? device : undefined)
                      setFailed(false)
                    }
                  }}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      variant="tertiary"
                      aria-label={device.name + " 로그아웃"}
                    >
                      로그아웃
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent
                    onCloseAutoFocus={(event) => {
                      const neighbor = nextFocus.current
                      if (!neighbor) return
                      event.preventDefault()
                      nextFocus.current = null
                      neighbor.focus({ preventScroll: true })
                    }}
                    onEscapeKeyDown={(e) => {
                      if (pending) e.preventDefault()
                    }}
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle className="wrap-anywhere">
                        {device.name}에서 로그아웃할까요?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        <span className="mb-2 block font-medium text-foreground">
                          {device.activity}
                        </span>
                        해당 기기에서만 다시 로그인해야 해요. 지금 쓰는 기기에는
                        영향을 주지 않아요.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    {failed && (
                      <p role="alert" className="text-sm text-destructive">
                        로그아웃하지 못했어요. 다시 시도해 주세요.
                      </p>
                    )}
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={pending}>
                        취소
                      </AlertDialogCancel>
                      <Button
                        type="button"
                        loading={pending}
                        onClick={() => revoke(device)}
                      >
                        {failed ? "다시 시도" : "로그아웃"}
                      </Button>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </li>
          )
        })}
      </ul>
      <p className="border-t border-border/60 pt-3 text-xs/5 break-keep text-muted-foreground">
        {devices.length
          ? "쓰지 않는 기기에서 로그아웃할 수 있어요."
          : "지금 쓰는 기기에서만 로그인 중이에요."}
      </p>
    </section>
  )
}
