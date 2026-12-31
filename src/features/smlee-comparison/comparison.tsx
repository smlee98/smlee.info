"use client"

import {
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type Dispatch,
} from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Bell,
  BellOff,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react"

import {
  Button,
  Slider,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
} from "@/features/smlee-comparison/controls"

import styles from "./comparison.module.css"
import {
  curves,
  initialState,
  names,
  reduce,
  rhythms,
  saveDelay,
  type Action,
  type Direction,
  type State,
} from "./state"
import { TokenGuide } from "./token-guide"

function preference(query: string) {
  const subscribe = (listener: () => void) => {
    const media = window.matchMedia(query)
    media.addEventListener("change", listener)
    return () => media.removeEventListener("change", listener)
  }
  return () =>
    useSyncExternalStore(
      subscribe,
      () => window.matchMedia(query).matches,
      () => false
    )
}
const useReducedMotion = preference("(prefers-reduced-motion: reduce)")
const useHighContrast = preference("(prefers-contrast: more)")
const messages = {
  idle: "",
  saving: "저장 중이에요.",
  success: "저장했어요.",
  error: "저장하지 못했어요. 다시 저장해 주세요.",
}
const directions = ["1", "2", "3"] as const
function isDirection(value: string): value is Direction {
  return Object.hasOwn(names, value)
}
type Props = { state: State; dispatch: Dispatch<Action>; reduced: boolean }

function Directions({ state, dispatch, reduced }: Props) {
  const [previous, setPrevious] = useState(state.direction)
  return (
    <ToggleGroup
      type="single"
      aria-label="디자인 방향"
      data-kind="directions"
      data-reduced={reduced}
      className={styles.directions}
      data-forward={previous < state.direction}
      value={state.direction}
      spacing={0}
      onValueChange={(value) => {
        if (!isDirection(value)) return
        setPrevious(state.direction)
        dispatch({ type: "direction", value })
      }}
    >
      {directions.map((direction) => (
        <ToggleGroupItem
          key={direction}
          value={direction}
          aria-label={`방향 ${direction} ${names[direction]}`}
        >
          {names[direction]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function Samples({ state, dispatch, reduced }: Props) {
  const id = useId()
  const { direction, disabled, settings, draft, status, source } = state
  const locked = disabled || status === "saving"
  const rhythm = state.rhythmDraft ?? state.rhythm ?? rhythms[direction]
  const timing = {
    "--press-ms": (reduced ? 0 : rhythm.press) + "ms",
    "--release-ms": (reduced ? 0 : rhythm.release) + "ms",
    "--curve": curves[rhythm.curve],
    "--switch-ms": (reduced ? 0 : direction === "2" ? 300 : 400) + "ms",
    "--switch-color-ms": reduced ? "0ms" : "300ms",
    "--switch-curve": direction === "2" ? "ease" : curves["3"],
    "--scale": 0.96,
  } as CSSProperties
  return (
    <section
      aria-label="알림음 설정"
      data-direction={direction}
      data-reduced={reduced}
      style={timing}
      className={styles.samples}
    >
      <div className={styles.actions}>
        {(["short", "long"] as const).map((variant) => (
          <Button
            key={variant}
            type="button"
            variant={variant}
            direction={direction}
            status={source === variant ? status : "idle"}
            aria-disabled={status === "saving" || undefined}
            disabled={disabled}
            onClick={() => dispatch({ type: "save", source: variant })}
          >
            {variant === "short" ? "저장" : "알림 설정 저장하기"}
          </Button>
        ))}
      </div>
      <p
        className={styles.feedback}
        role="status"
        aria-atomic="true"
        data-error={status === "error"}
      >
        {messages[status]}
      </p>
      <div className={styles.setting}>
        <label htmlFor={id}>알림음</label>
        <span aria-hidden="true" className={styles.state}>
          {settings.enabled ? "켜짐" : "꺼짐"}
        </span>
        <Switch
          id={id}
          sample
          direction={direction}
          checked={settings.enabled}
          disabled={locked}
          onCheckedChange={(value) => dispatch({ type: "enabled", value })}
        />
      </div>
      <div className={styles.volume}>
        <span aria-hidden="true">음량</span>
        <Slider
          sample
          direction={direction}
          aria-label="음량"
          aria-valuetext={draft + "%"}
          value={[draft]}
          step={5}
          disabled={locked}
          onValueChange={([value]) => dispatch({ type: "draft", value })}
          onValueCommit={([value]) => dispatch({ type: "volume", value })}
        />
        <span className={styles.value}>{draft}%</span>
      </div>
    </section>
  )
}

function Saved({ saved }: Pick<State, "saved">) {
  const Icon = saved.enabled ? Bell : BellOff
  return (
    <section className={styles.saved} aria-label="저장된 알림 설정">
      <h2>알림음 설정</h2>
      <div className={styles.notification}>
        <Icon size={20} aria-hidden="true" />
        <div>
          <h3>탑승이 시작됐어요</h3>
          <p>
            알림음 {saved.enabled ? "켜짐" : "꺼짐"} · {saved.volume}%
          </p>
        </div>
      </div>
      <p>이 화면에서만 저장돼요. 소리는 재생되지 않아요.</p>
    </section>
  )
}

function Conditions({ state, dispatch, reduced }: Props) {
  const id = useId()
  const rhythm = state.rhythmDraft ?? state.rhythm ?? rhythms[state.direction]
  const options = [
    ["reduced", "동작 줄이기"],
    ["disabled", "비활성"],
    ["failNext", "저장 오류 재현"],
  ] as const
  const times = [
    ["press", "누름 시간", 200],
    ["release", "복원 시간", 400],
  ] as const
  return (
    <>
      <div className={styles.options}>
        <h2>비교 조건</h2>
        <div className={styles.row}>
          <span>밝기</span>
          <ToggleGroup
            type="single"
            aria-label="밝기"
            spacing={0}
            value={state.theme ?? "site"}
            onValueChange={(value) => {
              if (value === "site" || value === "light" || value === "dark")
                dispatch({
                  type: "theme",
                  value: value === "site" ? null : value,
                })
            }}
          >
            <ToggleGroupItem value="site">사이트</ToggleGroupItem>
            <ToggleGroupItem value="light">밝음</ToggleGroupItem>
            <ToggleGroupItem value="dark">어두움</ToggleGroupItem>
          </ToggleGroup>
        </div>
        {options.map(([key, label]) => (
          <div key={key} className={styles.row}>
            <label htmlFor={id + key}>
              {label}
              {key === "failNext" && (
                <span className={styles.once}>한 번만</span>
              )}
            </label>
            <Switch
              id={id + key}
              checked={state[key]}
              onCheckedChange={(value) => dispatch({ type: key, value })}
            />
          </div>
        ))}
        {reduced && (
          <p>
            {state.reduced
              ? "움직임 없이 바로 반영해요."
              : "기기 설정에 따라 동작을 줄이고 있어요."}
          </p>
        )}
      </div>
      <div className={styles.options}>
        <div className={styles.row}>
          <h2>{state.rhythm ? "세 방향에 같은 시간 적용" : "버튼 움직임"}</h2>
          <Button
            type="button"
            disabled={!state.rhythm}
            onClick={() => dispatch({ type: "defaultRhythm" })}
          >
            기본 리듬으로
          </Button>
        </div>
        {times.map(([field, label, max]) => (
          <div key={field}>
            <div className={styles.row}>
              <span>{label}</span>
              <span>{rhythm[field]}ms</span>
            </div>
            <Slider
              min={0}
              max={max}
              step={5}
              value={[rhythm[field]]}
              aria-label={label}
              aria-valuetext={rhythm[field] + "밀리초"}
              direction={state.direction}
              onValueChange={([value]) =>
                dispatch({
                  type: "previewTime",
                  field,
                  value,
                  direction: state.direction,
                })
              }
              onValueCommit={([value]) =>
                dispatch({ type: "adjust", value: { [field]: value } })
              }
            />
          </div>
        ))}
        <div className={styles.row}>
          <span>복원 곡선</span>
          <ToggleGroup
            type="single"
            aria-label="복원 곡선"
            spacing={0}
            value={rhythm.curve}
            onValueChange={(value) => {
              if (isDirection(value))
                dispatch({ type: "adjust", value: { curve: value } })
            }}
          >
            <ToggleGroupItem value="1">기본</ToggleGroupItem>
            <ToggleGroupItem value="2">부드럽게</ToggleGroupItem>
            <ToggleGroupItem value="3">탄력 있게</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
    </>
  )
}

export function Comparison() {
  const [state, dispatch] = useReducer(reduce, undefined, () => initialState())
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const id = useId()
  const systemReduced = useReducedMotion()
  const highContrast = useHighContrast()
  const reduced = state.reduced || systemReduced
  const pending = state.pending
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(
      () => dispatch({ type: "finish", request: pending }),
      saveDelay
    )
    return () => window.clearTimeout(timer)
  }, [pending])
  useEffect(() => {
    if (!open) return
    panel.current?.focus({ preventScroll: true })
    panel.current?.scrollIntoView({ block: "nearest" })
  }, [open])
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <div
      data-slot="layout-wide"
      data-theme={state.theme ?? "site"}
      data-active={state.direction}
      data-contrast={highContrast}
      data-motion-off={reduced}
      className={styles.root}
    >
      <div className={styles.layout}>
        <div className={styles.back}>
          <Link
            href="/foundation"
            prefetch={false}
            aria-label="디자인 기준으로 돌아가기"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            디자인 기준
          </Link>
        </div>
        <header className={styles.heading}>
          <div>
            <h1>인터랙션 비교</h1>
            <p>저장을 누른 채 버튼 밖에서 손을 떼면 취소돼요.</p>
          </div>
          <Directions state={state} dispatch={dispatch} reduced={reduced} />
        </header>
        <div className={styles.stage}>
          <ToggleGroup
            type="single"
            aria-label="보기"
            spacing={0}
            className={styles.view}
            data-kind="view"
            value={state.context ? "context" : "solo"}
            onValueChange={(value) => {
              if (value)
                dispatch({ type: "context", value: value === "context" })
            }}
          >
            <ToggleGroupItem value="solo">단독</ToggleGroupItem>
            <ToggleGroupItem value="context">사용 맥락</ToggleGroupItem>
          </ToggleGroup>
          <Samples
            key={state.resetId}
            state={state}
            dispatch={dispatch}
            reduced={reduced}
          />
          <div className={styles.tools}>
            <Button
              ref={trigger}
              type="button"
              className={styles.trigger}
              aria-expanded={open}
              aria-controls={id}
              onClick={() => (open ? close() : setOpen(true))}
            >
              <SlidersHorizontal aria-hidden="true" size={16} />
              {open ? "조건 닫기" : "조건 열기"}
            </Button>
            <Button
              type="button"
              className={styles.reset}
              aria-label="초기화"
              title="초기화"
              onClick={() => {
                dispatch({ type: "reset" })
                setOpen(false)
              }}
            >
              <RotateCcw aria-hidden="true" size={18} />
            </Button>
          </div>
        </div>
        {state.context && <Saved saved={state.saved} />}
        <aside
          className={styles.panel}
          ref={panel}
          id={id}
          tabIndex={-1}
          hidden={!open}
          aria-label="비교 조건"
          onKeyDown={(event) => {
            if (
              event.key === "Escape" &&
              !event.defaultPrevented &&
              !(event.target as HTMLElement).closest('[role="slider"]')
            )
              close()
          }}
        >
          <Conditions state={state} dispatch={dispatch} reduced={reduced} />
          <Button type="button" onClick={close}>
            조건 접기
          </Button>
        </aside>
        <TokenGuide state={state} reduced={reduced} contrast={highContrast} />
      </div>
    </div>
  )
}
