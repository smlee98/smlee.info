"use client"

import { useState } from "react"
import { ArrowRight, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Stepper } from "@/components/ui/stepper"

const steps = [
  { label: "정보 입력", hint: "팀 이름과 사용할 주소를 입력해요." },
  { label: "검토", hint: "팀을 만들기 전에 입력한 내용을 확인해요." },
  { label: "완료", hint: "이제 팀에 멤버를 초대할 수 있어요." },
]

export default function Example() {
  const [step, setStep] = useState("0")
  const [name, setName] = useState("작업실")
  const [address, setAddress] = useState("studio")
  const validAddress = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(address)
  const valid = name.trim() !== "" && validAddress
  const index = Number(step)
  const done = index === steps.length - 1
  return (
    <div className="grid w-full max-w-68 gap-3">
      <h3 className="text-lg font-semibold">팀 만들기</h3>
      <Stepper
        aria-label="등록 단계"
        className="[&_li:has(svg)]:after:bg-(--ui-action,var(--primary)) [&_li:not(:last-child)]:after:absolute [&_li:not(:last-child)]:after:top-5 [&_li:not(:last-child)]:after:left-[calc(50%+19px)] [&_li:not(:last-child)]:after:h-0.5 [&_li:not(:last-child)]:after:w-[calc(100%-32px)] [&_li:not(:last-child)]:after:bg-border"
        value={step}
        onValueChange={setStep}
        steps={steps.map(({ label }, i) => ({
          id: String(i),
          label,
          status: i < index ? "complete" : undefined,
          disabled: i > index + 1 || (i > 0 && !valid),
        }))}
      />
      {index === 0 ? (
        <div className="grid gap-2 text-[14px] font-medium [&_input]:h-11">
          <label className="grid gap-1">
            팀 이름
            <Input
              value={name}
              maxLength={32}
              aria-invalid={!name.trim() || undefined}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="grid gap-1">
            팀 주소
            <Input
              value={address}
              maxLength={32}
              spellCheck={false}
              autoCapitalize="off"
              aria-invalid={!validAddress || undefined}
              onChange={(event) => setAddress(event.target.value)}
            />
          </label>
        </div>
      ) : (
        <div className="grid gap-1 rounded-xl bg-muted/55 p-3 wrap-anywhere">
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-xl bg-(--ui-action,var(--primary)) text-(--ui-action-fg,var(--primary-foreground))">
              {name.trim().slice(0, 1)}
            </span>
            <strong className="text-lg font-semibold">{name.trim()}</strong>
          </div>
          <span className="text-xs text-muted-foreground">/{address}</span>
        </div>
      )}
      {done && (
        <p className="text-[15px] font-semibold">
          {name.trim()} 팀을 만들었어요.
        </p>
      )}
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
        <p
          className="min-w-20 flex-1 text-[13px] leading-5 text-muted-foreground"
          role="status"
        >
          {!name.trim()
            ? "팀 이름을 입력해 주세요."
            : !validAddress
              ? "팀 주소는 영문 소문자와 숫자로 적고, 단어 사이는 -로 이어 주세요."
              : steps[index].hint}
        </p>
        <Button
          variant="secondary"
          size="default"
          disabled={!valid}
          onClick={() => setStep(done ? "0" : String(index + 1))}
        >
          {done ? "다시 편집" : "다음"}
          {done ? <RotateCcw aria-hidden /> : <ArrowRight aria-hidden />}
        </Button>
      </div>
    </div>
  )
}
