"use client"

import { useId, useState } from "react"
import {
  ArrowLeftRight,
  CalendarDays,
  Check,
  Files,
  MessageCircle,
  Unplug,
} from "lucide-react"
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

const services = [
  {
    id: "calendar",
    name: "캘린더",
    action: "일정 동기화",
    permission: "일정 제목과 시간을 읽고 작업실에 표시해요.",
    Icon: CalendarDays,
    tone: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    id: "chat",
    name: "팀 메신저",
    action: "멘션 알림 받기",
    permission: "선택한 채널에 멘션 알림을 보낼 수 있어요.",
    Icon: MessageCircle,
    tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  {
    id: "drive",
    name: "클라우드",
    action: "문서 가져오기",
    permission: "직접 선택한 문서의 이름과 내용을 읽을 수 있어요.",
    Icon: Files,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
] as const
type ServiceId = (typeof services)[number]["id"]
const demoAccounts = {
  calendar: "studio@example.com\n일정 동기화 중",
  chat: "Studio 팀\n멘션 알림 수신 중",
  drive: "팀 공유함\n가져오기 가능",
}
type Props = {
  connectionDetails?: Partial<Record<ServiceId, string>>
  initialConnected?: ServiceId[]
  onConnectionChange?: (
    service: ServiceId,
    connected: boolean
  ) => Promise<void> | void
}
export default function Example({
  initialConnected = ["calendar"],
  onConnectionChange,
  connectionDetails = onConnectionChange ? {} : demoAccounts,
}: Props = {}) {
  const id = useId()
  const [connected, setConnected] = useState(() => new Set(initialConnected))
  const [intent, setIntent] = useState<{ id: ServiceId; connect: boolean }>()
  const { run, pending: busy } = useSingleRequest()
  const [failed, setFailed] = useState(false)
  async function confirm(service: (typeof services)[number]) {
    if (
      busy ||
      intent?.id !== service.id ||
      connected.has(service.id) === intent.connect
    )
      return
    const next = intent.connect
    setFailed(false)
    const result = await run(() => onConnectionChange?.(service.id, next))
    if (!result) return
    if (result.ok) {
      setConnected((previous) => {
        const result = new Set(previous)
        if (next) result.add(service.id)
        else result.delete(service.id)
        return result
      })
      toast.success(
        service.name + (next ? " 연결을 마쳤어요." : " 연결을 해제했어요.")
      )
    } else {
      setFailed(true)
    }
  }
  return (
    <section
      aria-labelledby={id}
      data-block-preview="integrations"
      className="mx-auto w-full max-w-[36rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11 [&_li>button]:col-start-2 [&_li>button]:justify-self-start @min-[26rem]:[&_li>button]:col-start-3"
    >
      <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
        연동 서비스
      </h3>
      <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
        작업실에 필요한 도구를 연결하세요.
      </p>
      <ul className="mt-4 divide-y divide-border/60">
        {services.map((service) => {
          const linked = connected.has(service.id)
          const detail = connectionDetails[service.id]
          // The row updates immediately. Keep the confirmed action intact
          // until Radix unmounts the closing dialog.
          const target = intent?.id === service.id ? intent.connect : undefined
          const open = target !== undefined && target !== linked
          const disconnect = target === undefined ? linked : !target
          const { Icon, name, tone } = service
          return (
            <li
              key={service.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-5 @min-[26rem]:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              <div
                className={
                  "grid size-9 shrink-0 place-items-center rounded-xl @max-[15rem]:size-8 " +
                  tone
                }
              >
                <Icon aria-hidden size={20} />
              </div>
              <div className="min-w-0 flex-1 break-keep">
                <p className="text-base font-semibold">{name}</p>
                <p className="my-2 text-sm/5">
                  {service.id === "chat" ? "쓰기" : "읽기"} ·{" "}
                  {service.permission}
                </p>
                <p className="mt-0.5 text-sm/5 wrap-anywhere whitespace-pre-line text-muted-foreground">
                  {(linked ? detail : undefined) ?? service.action}
                </p>
              </div>
              <AlertDialog
                open={open}
                onOpenChange={(open) => {
                  if (!busy) {
                    setFailed(false)
                    setIntent(
                      open ? { id: service.id, connect: !linked } : undefined
                    )
                  }
                }}
              >
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant={linked ? "ghost" : "tertiary"}
                    size="sm"
                    aria-label={name + (linked ? " 연결 해제" : " 연결")}
                    className="min-w-16 px-2"
                  >
                    {linked ? (
                      <>
                        <Check
                          aria-hidden
                          className="size-3.5 text-emerald-600 dark:text-emerald-400"
                        />
                        연결됨
                      </>
                    ) : (
                      "연결"
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent
                  onEscapeKeyDown={(e) => {
                    if (busy) e.preventDefault()
                  }}
                >
                  <AlertDialogHeader>
                    <div
                      className={
                        "mb-2 grid size-11 place-items-center rounded-2xl " +
                        tone
                      }
                    >
                      <Icon aria-hidden size={22} />
                    </div>
                    <AlertDialogTitle>
                      {name} 연결
                      {disconnect ? "을 해제할까요?" : "을 허용할까요?"}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="break-keep">
                      {disconnect && detail && (
                        <span className="mb-2 block font-medium wrap-anywhere whitespace-pre-line text-foreground">
                          {detail}
                        </span>
                      )}
                      {disconnect
                        ? "‘" +
                          service.action +
                          "’ 기능을 더 이상 사용할 수 없어요. 필요하면 다시 연결할 수 있어요."
                        : service.permission}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  {!onConnectionChange && (
                    <p className="text-xs text-muted-foreground">
                      예시 화면으로, 실제 서비스에 접근하지 않아요.
                    </p>
                  )}
                  {failed && (
                    <p role="alert" className="text-sm text-destructive">
                      연결 상태를 바꾸지 못했어요. 다시 시도해 주세요.
                    </p>
                  )}
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={busy}>취소</AlertDialogCancel>
                    <Button
                      type="button"
                      variant={disconnect ? "destructive-soft" : "default"}
                      disabled={!open}
                      loading={busy}
                      onClick={() => confirm(service)}
                    >
                      {disconnect ? (
                        <Unplug aria-hidden />
                      ) : (
                        <ArrowLeftRight aria-hidden />
                      )}
                      {failed
                        ? "다시 시도"
                        : disconnect
                          ? "연결 해제"
                          : "연결 허용"}
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </li>
          )
        })}
      </ul>
      <p className="border-t border-border/60 pt-4 text-xs/5 break-keep text-muted-foreground">
        연결된 도구를 누르면 권한을 해제할 수 있어요.
      </p>
    </section>
  )
}
