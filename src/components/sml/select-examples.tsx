"use client"

import { useState } from "react"

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PropertyTable } from "@/components/ui/table"

export function SelectExample() {
  const [frequency, setFrequency] = useState("weekly")
  return (
    <div className="grid w-full max-w-64 gap-1.5">
      <span className="text-[15px] font-medium">알림 주기</span>
      <div className="flex items-center gap-1" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span
            key={i}
            className="h-2 flex-1 rounded-full"
            style={{
              background:
                frequency === "daily" || i === 0
                  ? "var(--ui-action,var(--primary))"
                  : "var(--muted)",
            }}
          />
        ))}
      </div>
      <Select value={frequency} onValueChange={setFrequency} name="frequency">
        <SelectTrigger
          aria-label="알림 주기"
          className="h-12 w-full text-[15px]"
        >
          <SelectValue placeholder="주기를 선택해 주세요" />
        </SelectTrigger>
        <SelectContent
          position="item-aligned"
          className="[&_[role=option]]:min-h-11"
        >
          <SelectGroup>
            <SelectLabel>이메일 요약</SelectLabel>
            <SelectItem value="daily">매일</SelectItem>
            <SelectItem value="weekly">매주</SelectItem>
            <SelectItem value="monthly">매월</SelectItem>
            <SelectItem value="off" disabled>
              받지 않기
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <output className="text-[14px] text-muted-foreground">
        {frequency === "daily"
          ? "매일 아침"
          : frequency === "weekly"
            ? "월요일 아침"
            : "매월 첫날"}
        에 요약을 보내요.
      </output>
    </div>
  )
}

export function NativeExample() {
  const [env, setEnv] = useState("preview")
  return (
    <form className="w-full max-w-60 min-w-0">
      <label className="grid gap-1.5 text-[15px] font-medium">
        배포 환경
        <NativeSelect
          className="h-12 w-full font-normal"
          value={env}
          onChange={(e) => setEnv(e.currentTarget.value)}
          name="env"
        >
          <NativeSelectOption value="preview">미리보기</NativeSelectOption>
          <NativeSelectOption value="staging">
            출시 전 검토 · 팀 전용
          </NativeSelectOption>
          <NativeSelectOption value="production">운영</NativeSelectOption>
        </NativeSelect>
      </label>
      <output className="mt-3 block text-[15px] font-medium">
        {env === "production"
          ? "모든 방문자에게 공개해요."
          : env === "staging"
            ? "팀원과 검토해요."
            : "나만 볼 수 있어요."}
      </output>
    </form>
  )
}

export function InlineExample() {
  const [day, setDay] = useState("월요일")
  return (
    <div className="max-w-full text-center text-[15px] leading-8 break-keep">
      <div className="mb-2 flex justify-center gap-1">
        {"월화수목금토일".split("").map((d) => (
          <span
            key={d}
            className="grid size-7 place-items-center rounded-lg text-[13px]"
            style={{
              background: day.includes(d)
                ? "var(--ui-action,var(--primary))"
                : "var(--muted)",
              color: day.includes(d)
                ? "var(--ui-action-fg,var(--primary-foreground))"
                : "var(--foreground)",
            }}
          >
            {d}
          </span>
        ))}
      </div>
      매주{" "}
      <Select value={day} onValueChange={setDay}>
        <SelectTrigger
          size="sm"
          className="inline-flex min-h-11 max-w-full border-transparent bg-muted align-middle shadow-none"
          aria-label="요일"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value="월요일">월요일</SelectItem>
          <SelectItem value="수요일">수요일</SelectItem>
          <SelectItem value="금요일">금요일</SelectItem>
          <SelectItem value="화요일과 목요일">화요일과 목요일</SelectItem>
        </SelectContent>
      </Select>
      <span className="ms-0.5 align-middle">에 알려줘요.</span>
    </div>
  )
}

export function CellExample() {
  return (
    <PropertyTable
      subject="작업"
      property="작업 상태"
      rows={[
        {
          label: "가입 화면",
          control: (
            <Select defaultValue="진행 중">
              <SelectTrigger
                size="sm"
                className="min-h-11 w-full font-medium"
                aria-label="가입 화면 작업 상태"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" collisionPadding={10}>
                {["대기 중", "진행 중", "완료"].map((value) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ),
        },
      ]}
    />
  )
}
