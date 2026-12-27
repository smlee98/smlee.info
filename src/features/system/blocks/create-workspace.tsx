"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Check, Layers3 } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { focusInStep, useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Stepper } from "@/components/ui/stepper"

type Workspace = { name: string; address: string; purpose: string }
type Props = {
  checkAddress?: (address: string) => boolean | Promise<boolean>
  onCreate?: (workspace: Workspace) => void | Promise<void>
}
const demo = { name: "", address: "", purpose: "team" }
const purposes = {
  team: "팀 프로젝트",
  individual: "개인 작업",
  school: "학습과 연구",
}

export default function Example({ checkAddress, onCreate }: Props = {}) {
  const id = useId()
  const [step, setStep] = useState("name")
  const [value, setValue] = useState(demo)
  const { run, pending: busy } = useSingleRequest()
  const [error, setError] = useState<{
    field?: keyof Workspace
    message: string
  }>()
  const heading = useRef<HTMLHeadingElement>(null)
  const name = useRef<HTMLInputElement>(null)
  const address = useRef<HTMLInputElement>(null)
  const purpose = purposes[value.purpose as keyof typeof purposes]
  useStepFocus(step, heading)
  useLayoutEffect(() => {
    if (!busy && error?.field === "address") focusInStep(address.current)
  }, [busy, error])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || step === "done") return
    if (step === "name") {
      const cleaned = value.name.trim()
      if (!cleaned) {
        setError({ field: "name", message: "작업실 이름을 입력해 주세요." })
        name.current?.focus()
        return
      }
      setValue({ ...value, name: cleaned })
      setStep("address")
      return
    }
    const cleaned = value.address.trim().toLowerCase()
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleaned) ||
      cleaned.length < 3 ||
      cleaned.length > 24
    ) {
      setError({
        field: "address",
        message: "영문 소문자, 숫자, 하이픈으로 3~24자를 입력해 주세요.",
      })
      return
    }
    setError(undefined)
    const availability = await run(
      () =>
        checkAddress
          ? checkAddress(cleaned)
          : Boolean(onCreate) ||
            !["studio", "design", "team"].includes(cleaned),
      { restoreFocusOnError: false }
    )
    if (!availability) return
    if (!availability.ok || !availability.value) {
      setError({
        field: "address",
        message: availability.ok
          ? "이미 쓰고 있는 주소예요. 다른 주소를 입력해 주세요."
          : "주소를 확인하지 못했어요. 다시 시도해 주세요.",
      })
      return
    }
    const workspace = { ...value, address: cleaned }
    const result = await run(() => onCreate?.(workspace))
    if (!result) return
    if (!result.ok) {
      setError({ message: "작업실을 만들지 못했어요. 다시 시도해 주세요." })
      return
    }
    setValue(workspace)
    setStep("done")
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="create-workspace"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="mb-5 flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <Layers3 aria-hidden className="size-4" />
        </span>
        <span className="text-sm font-semibold">Studio</span>
        <span className="ms-auto text-xs text-muted-foreground tabular-nums">
          {step === "name" ? "1" : "2"} / 2
        </span>
      </div>
      {step !== "done" && (
        <Stepper
          aria-label="작업실 만들기 단계"
          className="mb-5 rounded-2xl bg-muted/45 p-1.5 @max-[16rem]:[&_button]:gap-0"
          steps={[
            {
              id: "name",
              label: (
                <span className={step === "name" ? "" : "@max-[16rem]:sr-only"}>
                  기본 정보
                </span>
              ),
              status: step === "address" ? "complete" : undefined,
            },
            {
              id: "address",
              label: (
                <span
                  className={step === "address" ? "" : "@max-[16rem]:sr-only"}
                >
                  작업실 주소
                </span>
              ),
            },
          ]}
          value={step}
        />
      )}
      <h2
        ref={heading}
        tabIndex={-1}
        id={id + "-title"}
        className="text-xl/7 font-semibold tracking-tight outline-none"
      >
        {step === "name"
          ? "이름과 사용 목적을 정해요"
          : step === "address"
            ? "작업실 주소를 정해요"
            : "작업실을 만들었어요"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {step === "name"
          ? "함께 쓰는 사람이 알아보기 쉬운 이름이 좋아요."
          : step === "address"
            ? "팀원이 이 주소로 작업실을 찾을 수 있어요."
            : onCreate
              ? "팀원과 주소를 공유해 보세요."
              : "예제 데이터에만 반영했어요."}
      </p>
      {step === "done" ? (
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-primary/8 p-3">
            <Check aria-hidden className="size-5 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold wrap-anywhere">{value.name}</p>
              <p className="text-sm/6">{purpose}</p>
              <p className="text-xs wrap-anywhere text-muted-foreground">
                studio.example/{value.address}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setValue(demo)
              setStep("name")
            }}
          >
            다시 시작
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="mt-5 space-y-4">
          {step === "name" ? (
            <>
              <div className="grid gap-2">
                <Label htmlFor={id + "-name"}>작업실 이름</Label>
                <Input
                  id={id + "-name"}
                  ref={name}
                  value={value.name}
                  maxLength={32}
                  placeholder="예: 제품 디자인"
                  aria-invalid={error?.field === "name"}
                  aria-describedby={
                    error?.field === "name" ? id + "-error" : undefined
                  }
                  onChange={(e) => {
                    setValue({ ...value, name: e.target.value })
                    setError(undefined)
                  }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor={id + "-purpose"}>사용 목적</Label>
                <Select
                  value={value.purpose}
                  onValueChange={(purpose) => setValue({ ...value, purpose })}
                >
                  <SelectTrigger id={id + "-purpose"} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(purposes).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <div className="grid gap-2">
              <p className="mb-2 min-w-0 rounded-xl bg-muted/50 px-3 py-2.5 text-sm/5 wrap-anywhere">
                <span className="font-semibold">{value.name}</span>
                <span className="text-muted-foreground"> · {purpose}</span>
              </p>
              <Label htmlFor={id + "-address"}>작업실 주소</Label>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 rounded-xl border border-border bg-muted/40 p-1.5 @min-[17rem]:flex-nowrap">
                <span className="ps-2 text-xs text-muted-foreground">
                  studio.example/
                </span>
                <Input
                  id={id + "-address"}
                  ref={address}
                  className="min-w-0 grow"
                  value={value.address}
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={24}
                  readOnly={busy}
                  placeholder="design-team"
                  aria-invalid={error?.field === "address"}
                  aria-describedby={
                    error?.field === "address" ? id + "-error" : undefined
                  }
                  onChange={(e) => {
                    setValue({ ...value, address: e.target.value })
                    setError(undefined)
                  }}
                />
              </div>
              {!onCreate && !checkAddress && (
                <p className="text-xs text-muted-foreground">
                  예제에서 studio는 이미 쓰고 있는 주소예요.
                </p>
              )}
            </div>
          )}
          {error && (
            <p
              id={id + "-error"}
              className="text-xs font-medium text-destructive"
              role="alert"
            >
              {error.message}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {step === "address" && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setError(undefined)
                  setStep("name")
                }}
              >
                <ArrowLeft aria-hidden /> 이전
              </Button>
            )}
            <Button type="submit" className="min-w-0 flex-1" loading={busy}>
              {step === "name" ? "다음" : "작업실 만들기"}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
