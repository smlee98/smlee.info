"use client"

import { useEffect, useId, useState } from "react"

import type { ComponentId } from "@/config/component-menu"

import {
  Button,
  Checkbox,
  Input,
  InputOTP,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Textarea,
} from "../controls"
import { Segment } from "../segment/toggle-group"
import { saveDelay } from "../state"
import { CarouselPreview } from "./carousel-examples"
import {
  FileTreePreview,
  ListViewPreview,
  TimelinePreview,
} from "./collection-examples"
import styles from "./demo.module.css"
import { AccordionPreview, CommandPreview } from "./discovery-examples"
import {
  DropdownPreview,
  PopoverPreview,
  TooltipPreview,
} from "./floating-examples"
import { MeterPreview, ProgressBarPreview } from "./gauge-examples"
import { AvatarPreview, BadgePreview, CardPreview } from "./identity-examples"
import { EmptyStatePreview, SkeletonPreview } from "./loading-examples"
import { AlertPreview, ToastPreview } from "./notice-examples"
import { ModalPreview, SheetPreview } from "./panel-examples"
import { BreadcrumbsPreview, PaginationPreview } from "./path-examples"
import { RatingPreview } from "./rating-examples"
import {
  EmojiReactionButtonPreview,
  ToggleButtonPreview,
} from "./reaction-examples"
import { PreviewSurface } from "./specimen"
import { StepperPreview } from "./stepper-examples"
import { BottomTabPreview, TabsPreview } from "./tab-examples"
import { ResizablePreview, ToolbarPreview } from "./tool-examples"

function SaveButton() {
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle")

  useEffect(() => {
    if (status !== "saving") return
    const timer = window.setTimeout(() => setStatus("success"), saveDelay)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <>
      <Button
        type="button"
        direction="1"
        variant="short"
        status={status}
        onClick={() => setStatus("saving")}
      >
        저장
      </Button>
      <span className="sr-only" role="status">
        {status === "saving"
          ? "저장 중이에요."
          : status === "success"
            ? "저장했어요."
            : ""}
      </span>
    </>
  )
}

function CheckboxPreview() {
  const id = useId()
  return (
    <div className={styles.choice}>
      <Checkbox id={id} defaultChecked />
      <label htmlFor={id}>뉴스레터</label>
    </div>
  )
}

function RadioPreview() {
  const id = useId()
  return (
    <RadioGroup
      className={styles.radios}
      aria-label="계정 유형"
      defaultValue="개인"
    >
      {["개인", "팀"].map((type) => (
        <div className={styles.choice} key={type}>
          <RadioGroupItem value={type} id={id + type} />
          <label htmlFor={id + type}>{type}</label>
        </div>
      ))}
    </RadioGroup>
  )
}

function SegmentPreview() {
  const [period, setPeriod] = useState("일")
  return (
    <div className={styles.segment}>
      <Segment
        label="조회 기간"
        options={["일", "주", "월"]}
        value={period}
        onChange={setPeriod}
      />
    </div>
  )
}

function Preview({ id }: { id: ComponentId }) {
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(60)

  switch (id) {
    case "button":
      return <SaveButton />
    case "switch":
      return (
        <Switch
          aria-label="알림음"
          direction="1"
          sample
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      )
    case "slider":
      return (
        <Slider
          aria-label="음량"
          aria-valuetext={volume + "%"}
          direction="1"
          sample
          value={[volume]}
          onValueChange={([value]) => setVolume(value)}
          step={5}
        />
      )
    case "checkbox":
      return <CheckboxPreview />
    case "radio-group":
      return <RadioPreview />
    case "segment":
      return <SegmentPreview />
    case "input":
      return (
        <Input
          className={styles.field}
          aria-label="이름"
          placeholder="이름을 입력해 주세요"
          autoComplete="off"
        />
      )
    case "text-area":
      return (
        <Textarea
          className={styles.field}
          aria-label="메모"
          rows={2}
          placeholder="메모를 남겨 주세요"
        />
      )
    case "select":
      return (
        <Select defaultValue="latest">
          <SelectTrigger className={styles.field} aria-label="정렬 기준">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">최신순</SelectItem>
            <SelectItem value="popular">인기순</SelectItem>
            <SelectItem value="oldest">오래된 순</SelectItem>
          </SelectContent>
        </Select>
      )
    case "input-otp":
      return (
        <InputOTP
          aria-label="예시 인증번호 4자리"
          maxLength={4}
          defaultValue="12"
          autoComplete="off"
        />
      )
    case "tabs":
      return <TabsPreview />
    case "bottom-tab":
      return <BottomTabPreview />
    case "breadcrumbs":
      return <BreadcrumbsPreview />
    case "pagination":
      return <PaginationPreview />
    case "stepper":
      return <StepperPreview />
    case "accordion":
      return <AccordionPreview />
    case "command":
      return <CommandPreview />
    case "toast":
      return <ToastPreview />
    case "alert":
      return <AlertPreview />
    case "progress-bar":
      return <ProgressBarPreview />
    case "meter":
      return <MeterPreview />
    case "skeleton":
      return <SkeletonPreview />
    case "empty-state":
      return <EmptyStatePreview />
    case "modal":
      return <ModalPreview />
    case "sheet":
      return <SheetPreview />
    case "dropdown":
      return <DropdownPreview />
    case "popover":
      return <PopoverPreview />
    case "tooltip":
      return <TooltipPreview />
    case "avatar":
      return <AvatarPreview />
    case "badge":
      return <BadgePreview />
    case "card":
      return <CardPreview />
    case "list-view":
      return <ListViewPreview />
    case "timeline":
      return <TimelinePreview />
    case "carousel":
      return <CarouselPreview />
    case "file-tree":
      return <FileTreePreview />
    case "toggle-button":
      return <ToggleButtonPreview />
    case "emoji-reaction-button":
      return <EmojiReactionButtonPreview />
    case "rating":
      return <RatingPreview />
    case "toolbar":
      return <ToolbarPreview />
    case "resizable":
      return <ResizablePreview />
  }
}

export function Demo({ id }: { id: ComponentId }) {
  return (
    <PreviewSurface>
      <div className={styles.compact}>
        <Preview id={id} />
      </div>
    </PreviewSurface>
  )
}
