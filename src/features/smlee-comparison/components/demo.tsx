"use client"

import { useId } from "react"

import type { ComponentId } from "@/config/component-menu"

import {
  Button,
  Checkbox,
  Input,
  InputOTP,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Textarea,
} from "../controls"
import { Segment } from "../segment/toggle-group"
import { CalendarPreview } from "./calendar-examples"
import { CarouselPreview } from "./carousel-examples"
import { BarChartPreview, LineChartPreview } from "./cartesian-examples"
import {
  FileTreePreview,
  ListViewPreview,
  TimelinePreview,
} from "./collection-examples"
import { AgentProgressPreview, PromptInputPreview } from "./composer-examples"
import { CopyButtonPreview } from "./copy-button-examples"
import { DataGridPreview } from "./data-grid-examples"
import { DatePickerPreview } from "./date-picker-examples"
import styles from "./demo.module.css"
import { AccordionPreview, CommandPreview } from "./discovery-examples"
import {
  ColorPickerPreview,
  DropZonePreview,
  RichTextEditorPreview,
} from "./editing-examples"
import {
  DropdownPreview,
  PopoverPreview,
  TooltipPreview,
} from "./floating-examples"
import {
  FieldsetPreview,
  NumberFieldPreview,
  SearchFieldPreview,
} from "./form-examples"
import { MeterPreview, ProgressBarPreview } from "./gauge-examples"
import { GitHubContributionsPreview } from "./github-contributions-examples"
import { AvatarPreview, BadgePreview, CardPreview } from "./identity-examples"
import { EmptyStatePreview, SkeletonPreview } from "./loading-examples"
import { MapPreview } from "./map-examples"
import { AudioPlayerPreview, SpeechInputPreview } from "./media-examples"
import {
  ChatMessagePreview,
  MarkdownPreview,
  StreamingTextPreview,
} from "./message-examples"
import { KPIPreview, NumberValuePreview } from "./metric-examples"
import { AlertPreview, ToastPreview } from "./notice-examples"
import { ComboBoxPreview, TagGroupPreview } from "./option-examples"
import { ModalPreview, SheetPreview } from "./panel-examples"
import { PasswordFieldPreview } from "./password-field-examples"
import { BreadcrumbsPreview, PaginationPreview } from "./path-examples"
import { PieChartPreview, RadarChartPreview } from "./polar-examples"
import { RatingPreview } from "./rating-examples"
import {
  EmojiReactionButtonPreview,
  ToggleButtonPreview,
} from "./reaction-examples"
import { PreviewSurface } from "./specimen"
import { SpinnerPreview } from "./spinner-examples"
import { StepperPreview } from "./stepper-examples"
import { BottomTabPreview, TabsPreview } from "./tab-examples"
import { TablePreview } from "./table-examples"
import { TimeFieldPreview } from "./time-field-examples"
import { ResizablePreview, ToolbarPreview } from "./tool-examples"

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
  return (
    <div className={styles.segment}>
      <Segment
        label="조회 기간"
        options={["일", "주", "월"]}
        value="일"
        onChange={() => {}}
      />
    </div>
  )
}

function Preview({ id }: { id: ComponentId }) {
  switch (id) {
    case "button":
      return (
        <Button type="button" variant="short" direction="1">
          저장
        </Button>
      )
    case "copy-button":
      return <CopyButtonPreview />
    case "switch":
      return <Switch aria-label="알림음" direction="1" sample defaultChecked />
    case "slider":
      return (
        <Slider
          aria-label="음량"
          aria-valuetext="60%"
          direction="1"
          sample
          defaultValue={[60]}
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
    case "password-field":
      return <PasswordFieldPreview />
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
            <SelectValue>최신순</SelectValue>
          </SelectTrigger>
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
    case "spinner":
      return <SpinnerPreview />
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
    case "fieldset":
      return <FieldsetPreview />
    case "search-field":
      return <SearchFieldPreview />
    case "number-field":
      return <NumberFieldPreview />
    case "combo-box":
      return <ComboBoxPreview />
    case "tag-group":
      return <TagGroupPreview />
    case "drop-zone":
      return <DropZonePreview />
    case "color-picker":
      return <ColorPickerPreview />
    case "rich-text-editor":
      return <RichTextEditorPreview />
    case "calendar":
      return <CalendarPreview />
    case "date-picker":
      return <DatePickerPreview />
    case "time-field":
      return <TimeFieldPreview />
    case "number-value":
      return <NumberValuePreview />
    case "kpi":
      return <KPIPreview />
    case "table":
      return <TablePreview />
    case "data-grid":
      return <DataGridPreview />
    case "line-chart":
      return <LineChartPreview />
    case "bar-chart":
      return <BarChartPreview />
    case "pie-chart":
      return <PieChartPreview />
    case "radar-chart":
      return <RadarChartPreview />
    case "github-contributions":
      return <GitHubContributionsPreview />
    case "map":
      return <MapPreview />
    case "chat-message":
      return <ChatMessagePreview />
    case "markdown":
      return <MarkdownPreview />
    case "streaming-text":
      return <StreamingTextPreview />
    case "prompt-input":
      return <PromptInputPreview />
    case "agent-progress":
      return <AgentProgressPreview />
    case "speech-input":
      return <SpeechInputPreview />
    case "audio-player":
      return <AudioPlayerPreview />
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
