"use client"

import {
  useEffect,
  useId,
  useReducer,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react"
import type { Route } from "next"
import Link from "next/link"
import { RotateCcw } from "lucide-react"

import { Button } from "../controls/button"
import { minimumLift } from "../controls/lens"
import { Slider } from "../controls/slider"
import { Switch } from "../controls/switch"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { Segment } from "../segment/toggle-group"
import {
  curves,
  initialState,
  reduce,
  rhythms,
  saveDelay,
  type Direction,
  type Rhythm,
} from "../state"
import { useAppearance } from "./article-tools"
import common from "./article.module.css"
import { FeedbackExamples } from "./feedback-examples"
import styles from "./interaction.module.css"

function preference(query: string) {
  function subscribe(update: () => void) {
    const media = window.matchMedia(query)
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }
  return () =>
    useSyncExternalStore(
      subscribe,
      () => window.matchMedia(query).matches,
      () => false
    )
}

const useReducedMotion = preference("(prefers-reduced-motion: reduce)")
const useReducedTransparency = preference(
  "(prefers-reduced-transparency: reduce), (forced-colors: active)"
)

function Option({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className={styles.option}>
      <label htmlFor={id}>{label}</label>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
    </div>
  )
}

function Rules({
  items,
}: {
  items: [string, string, Route<`/components/view/${string}`>?][]
}) {
  return (
    <dl className={common.rules}>
      {items.map(([term, detail, href]) => (
        <div key={term}>
          <dt>
            {href ? (
              <Link className={common.link} href={href}>
                {term}
              </Link>
            ) : (
              term
            )}
          </dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

const timings = [
  ["press", "누름 시간", 200],
  ["release", "복원 시간", 400],
] as const
const curveNames = { "1": "기본", "2": "부드럽게", "3": "탄력 있게" } as const

export function MotionArticle() {
  const [rhythm, setRhythm] = useState<Rhythm>(rhythms["1"])
  const [count, setCount] = useState(0)
  const [less, setLess] = useState(false)
  const systemReduced = useReducedMotion()
  const reduced = systemReduced || less
  const { contrast, style } = useAppearance()
  const timing = {
    "--press-ms": reduced ? "0ms" : rhythm.press + "ms",
    "--release-ms": reduced ? "0ms" : rhythm.release + "ms",
    "--curve": curves[rhythm.curve],
  } as CSSProperties
  return (
    <div className={common.article} style={contrast ? style : undefined}>
      <section>
        <h2 id="example">누름과 복원</h2>
        <p>
          버튼을 누른 채 잠시 기다렸다가 놓아 보세요. 손을 뗀 순간 횟수가
          바뀌고, 버튼이 원래 크기로 돌아와요.
        </p>
        <div className={common.demo} data-contrast={contrast}>
          <div
            className={styles.stage}
            style={timing}
            data-reduced={reduced}
            data-direction="1"
          >
            <Button
              type="button"
              variant="short"
              direction="1"
              onClick={() => setCount((n) => n + 1)}
            >
              한 번 더
            </Button>
            <span role="status">
              누른 횟수 <strong>{count}회</strong>
            </span>
          </div>
          <div className={styles.tools}>
            <Option
              label={
                systemReduced ? "기기에서 동작 줄이기 사용 중" : "동작 줄이기"
              }
              checked={reduced}
              onChange={setLess}
              disabled={systemReduced}
            />
            <Button
              variant="weak"
              color="dark"
              size="sm"
              type="button"
              onClick={() => {
                setRhythm(rhythms["1"])
                setCount(0)
                setLess(false)
              }}
            >
              <RotateCcw aria-hidden size={16} />
              초기화
            </Button>
          </div>
          <div className={styles.controls}>
            {timings.map(([key, label, max]) => (
              <div key={key}>
                <div className={styles.readout}>
                  <span>{label}</span>
                  <strong>{rhythm[key]}ms</strong>
                </div>
                <Slider
                  aria-label={label}
                  aria-valuetext={rhythm[key] + "밀리초"}
                  value={[rhythm[key]]}
                  step={5}
                  max={max}
                  disabled={reduced}
                  onValueChange={([value]) =>
                    setRhythm({ ...rhythm, [key]: value })
                  }
                />
              </div>
            ))}
            <div className={styles.curves}>
              <span>움직임 곡선</span>
              <ToggleGroup
                type="single"
                aria-label="움직임 곡선"
                value={rhythm.curve}
                disabled={reduced}
                data-kind="view"
                onValueChange={(value) => {
                  if (value === "1" || value === "2" || value === "3")
                    setRhythm({ ...rhythm, curve: value })
                }}
              >
                {(Object.keys(curveNames) as Direction[]).map((key) => (
                  <ToggleGroupItem key={key} value={key}>
                    {curveNames[key]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>
          <p className={common.note}>
            {reduced ? (
              "움직임 없이 안쪽 선으로 누름을 표시해요."
            ) : (
              <>
                현재 곡선 <code>{curves[rhythm.curve]}</code>
              </>
            )}
          </p>
        </div>
      </section>
      <section>
        <h2 id="rules">시간과 곡선</h2>
        <p>
          복원 시간을 400ms로 늘린 뒤 기본값과 비교해 보세요. 움직임이 길어져도
          다음 입력은 바로 받아요.
        </p>
        <Rules
          items={[
            [
              "버튼을 누를 때",
              "안쪽 면만 96%로 줄여요. 누름과 복원은 각각 200ms, 기본 곡선은 ease예요.",
            ],
            [
              "스위치를 놓을 때",
              "손잡이는 22px를 이동해요. 400ms 동안 목표를 살짝 넘어갔다 돌아오고, 트랙 색은 300ms에 걸쳐 바뀌어요.",
            ],
            [
              "음량을 바꿀 때",
              "끌어가는 동안 숫자와 채움 끝이 손잡이를 따라가요. 값은 5%씩 바뀌어요.",
            ],
            [
              "탭을 바꿀 때",
              "일반 탭은 밑줄로 현재 위치를 알려요. 하단 탭과 분할 선택은 누르거나 끌 때 선택 표시가 손가락을 따라가요.",
            ],
            [
              "알림이 쌓일 때",
              "새 토스트는 화면 하단에 나타나고 앞선 알림은 위로 포개져요. 마우스를 올리거나 초점을 옮기면 펼쳐져요.",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="check">동작 줄이기</h2>
        <p>
          예시에서 ‘동작 줄이기’를 켜고 다시 눌러 보세요. 버튼의 크기는
          그대로이고 안쪽에 2px 선이 나타나요. 키보드로는 Space를 누른 채
          유지하면 확인할 수 있어요.
        </p>
        <p>
          진행률은 중간 움직임을 건너뛰고 새 값으로 바뀌어요. 불러오는 중인
          자리도 깜빡임 없이 그대로 표시해요.
        </p>
      </section>
    </div>
  )
}

const periods = ["하루", "한 주", "한 달"]

function Selection({
  disabled = false,
  volume = false,
}: {
  disabled?: boolean
  volume?: boolean
}) {
  const [enabled, setEnabled] = useState(true)
  const [value, setValue] = useState(60)
  const [period, setPeriod] = useState(periods[0])
  const id = useId()
  return (
    <div className={styles.selection}>
      <div className={styles.setting}>
        <label htmlFor={id}>알림음</label>
        <span aria-hidden="true">{enabled ? "켜짐" : "꺼짐"}</span>
        <Switch
          id={id}
          sample
          direction="1"
          checked={enabled}
          disabled={disabled}
          onCheckedChange={setEnabled}
        />
      </div>
      {volume && (
        <div className={styles.volume}>
          <span>음량</span>
          <Slider
            sample
            direction="1"
            aria-label="음량"
            aria-valuetext={value + "%"}
            step={5}
            value={[value]}
            onValueChange={([next]) => setValue(next)}
          />
          <span aria-hidden="true">{value}%</span>
        </div>
      )}
      <div className={styles.period}>
        <span>알림 요약 기간</span>
        <Segment
          label="알림 요약 기간"
          options={periods}
          value={period}
          disabled={disabled}
          onChange={setPeriod}
        />
      </div>
    </div>
  )
}

export function StateArticle() {
  const [locked, setLocked] = useState(false)
  const { contrast, style } = useAppearance()
  const reduced = useReducedMotion()
  return (
    <div className={common.article} style={contrast ? style : undefined}>
      <section>
        <h2 id="example">선택과 누름</h2>
        <p>
          선택한 기간을 길게 눌러 보세요. 선택 표시는 떠오르지만 손을 떼도
          기간은 그대로예요. 다른 항목으로 끌어 놓으면 선택이 바뀌어요.
        </p>
        <div
          className={common.demo}
          data-contrast={contrast}
          data-motion-off={reduced}
        >
          <div data-direction="1" data-reduced={reduced}>
            <Selection disabled={locked} />
          </div>
          <div className={styles.lock}>
            <Option label="입력 잠그기" checked={locked} onChange={setLocked} />
            <span className={common.note} role="status">
              {locked ? "현재 선택을 유지해요." : "값을 변경할 수 있어요."}
            </span>
          </div>
        </div>
      </section>
      <section>
        <h2 id="rules">상태의 조합</h2>
        <Rules
          items={[
            [
              "선택됨",
              "알림음이 켜지면 손잡이가 오른쪽에 머물고 트랙은 파란색으로 채워져요.",
            ],
            [
              "선택됨 + 누름",
              "누르고 있는 동안 손잡이가 떠올라요. 바뀐 값은 손을 뗄 때 확정해요.",
            ],
            [
              "선택됨 + 비활성",
              "선택 위치를 유지하고 불투명도를 50%로 낮춰요. 조작과 키보드 초점은 막아요.",
            ],
            [
              "키보드 초점",
              "Tab으로 이동하면 초점선이 나타나요. 스위치는 Space로, 기간은 방향키로 바꿔요.",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="input">선택과 입력 상태</h2>
        <Rules
          items={[
            [
              "Checkbox",
              "여러 항목을 함께 고를 때 써요. 일부만 선택하면 전체 선택에 가로선을 표시해요.",
              "/components/view/checkbox",
            ],
            [
              "Radio Group",
              "하나만 고를 때 써요. 두 선택 방식 모두 이름을 눌러 값을 바꿀 수 있어요.",
              "/components/view/radio-group",
            ],
            [
              "Input",
              "읽기 전용은 초점을 옮겨 내용을 복사할 수 있어요. 비활성 입력은 초점도 받지 않아요. 잘못 입력하면 값은 남겨 두고 고칠 내용을 아래에 알려요.",
              "/components/view/input",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="check">취소와 복원</h2>
        <p>
          기간을 끌다가 Esc를 누르거나 영역 밖에서 놓으면 처음 선택으로
          돌아와요. 두 항목의 정중앙에서 놓으면 뒤쪽 항목을 선택해요.
        </p>
        <p>
          스위치는 22px를 이동해요. 손잡이를 정중앙인 11px까지 끌었다 놓으면
          처음 상태가 유지돼요.
        </p>
      </section>
    </div>
  )
}

export function GlassArticle() {
  const [less, setLess] = useState(false)
  const systemReduced = useReducedMotion()
  const { contrast, style } = useAppearance()
  const opaque = useReducedTransparency()
  const reduced = systemReduced || less
  const suppressed = reduced || contrast || opaque
  return (
    <div className={common.article} style={contrast ? style : undefined}>
      <section>
        <h2 id="example">손잡이 조작</h2>
        <p>
          알림음 스위치와 음량 손잡이를 눌러 보세요. 손잡이 안으로 트랙이
          비치고, 빠르게 끌수록 가로로 늘어나요.
        </p>
        <div
          className={common.demo}
          data-contrast={contrast}
          data-motion-off={reduced}
        >
          <div data-direction="1" data-reduced={reduced}>
            <Selection volume />
          </div>
          <div className={styles.lock}>
            <Option
              label="동작 줄이기"
              checked={reduced}
              onChange={setLess}
              disabled={systemReduced}
            />
            <span className={common.note} role="status">
              {suppressed
                ? "단색으로 표시해요."
                : "누르면 유리 효과가 나타나요."}
            </span>
          </div>
        </div>
        <p>
          짧게 눌러도 손잡이가 최소 {minimumLift}ms 동안 떠 있어요. 놓으면 원래
          비율을 되찾고 흰색으로 돌아와요.
        </p>
      </section>
      <section>
        <h2 id="rules">적용 범위</h2>
        <Rules
          items={[
            [
              "스위치와 음량",
              "손잡이에만 적용해요. 음량 막대의 채운 부분은 조작 중에도 단색을 유지해요.",
            ],
            [
              "분할 선택",
              "같은 화면에서 보기를 바꿔요. 평소에는 선택한 항목을 단색으로 표시하고 누르거나 끌 때만 선택 표시가 유리처럼 떠올라요.",
            ],
            [
              "하단 탭",
              "화면을 이동할 때 써요. 기본 배경 위에서 현재 탭의 아이콘과 이름을 주색으로 강조해요. 조작 중에도 선택 표시에만 유리 효과를 써요.",
            ],
            [
              "일반 탭",
              "선택한 탭에 밑줄을 그려요. 누르거나 끌 때도 단색을 유지해요.",
            ],
            [
              "읽는 영역",
              "본문, 표, 카드와 진행률 표시에는 단색 배경을 써요. 내용이 겹쳐 읽기 어려워지는 일을 막아요.",
            ],
          ]}
        />
        <div className={styles.links}>
          <Link className={common.link} href="/components/view/segment">
            Segment
          </Link>
          <Link className={common.link} href="/components/view/bottom-tab">
            Bottom Tab
          </Link>
          <Link className={common.link} href="/components/view/tabs">
            Tabs
          </Link>
        </div>
      </section>
      <section>
        <h2 id="check">효과 줄이기</h2>
        <p>
          ‘동작 줄이기’를 켜고 다시 끌어 보세요. 유리 효과 없이 위치와 값이
          바뀌어요. 기기에서 투명도 줄이기나 강제 색상을 사용해도 단색으로
          표시해요.
        </p>
      </section>
    </div>
  )
}

export function FeedbackArticle() {
  const [state, dispatch] = useReducer(reduce, undefined, () => initialState())
  const { status, pending, settings, saved, failNext } = state
  const { contrast, style } = useAppearance()
  const reduced = useReducedMotion()
  const changed = saved.enabled !== settings.enabled
  const id = useId()
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(
      () => dispatch({ type: "finish", request: pending }),
      saveDelay
    )
    return () => window.clearTimeout(timer)
  }, [pending])
  const message =
    status === "error"
      ? "저장하지 못했어요. 변경한 값은 그대로예요. 다시 저장해 주세요."
      : status === "saving"
        ? "저장 중이에요."
        : status === "success"
          ? "알림 설정을 저장했어요."
          : changed
            ? "저장할 변경 사항이 있어요."
            : "알림음을 바꿔 보세요."
  return (
    <div className={common.article} style={contrast ? style : undefined}>
      <FeedbackExamples />
      <section>
        <h2 id="save">저장과 재시도</h2>
        <p>
          알림음을 바꾸고 ‘다음 저장 실패’를 켠 뒤 저장해 보세요. 이 예시에서만
          실패를 재현하고, 다음 시도는 정상적으로 처리해요.
        </p>
        <div className={common.demo} data-contrast={contrast}>
          <div
            data-direction="1"
            data-reduced={reduced}
            className={styles.feedback}
          >
            <div className={styles.setting}>
              <label htmlFor={id}>알림음</label>
              <span aria-hidden="true">
                {settings.enabled ? "켜짐" : "꺼짐"}
              </span>
              <Switch
                id={id}
                sample
                direction="1"
                checked={settings.enabled}
                disabled={!!pending}
                onCheckedChange={(value) =>
                  dispatch({ type: "enabled", value })
                }
              />
            </div>
            <Option
              label="다음 저장 실패"
              checked={failNext}
              disabled={!!pending}
              onChange={(value) => dispatch({ type: "failNext", value })}
            />
            <div className={styles.save}>
              <Button
                type="button"
                direction="1"
                variant="long"
                status={status}
                disabled={!changed && status === "idle"}
                aria-disabled={!changed && status === "success"}
                onClick={() => dispatch({ type: "save", source: "long" })}
              >
                {status === "error" ? "다시 저장" : "저장"}
              </Button>
              <p
                role="status"
                aria-atomic="true"
                className={styles.message}
                data-error={status === "error"}
              >
                {message}
              </p>
            </div>
          </div>
        </div>
        <Rules
          items={[
            [
              "저장 중",
              "버튼의 너비와 초점을 유지하고 같은 요청이 반복되지 않게 해요. 점 세 개가 150ms씩 늦게 움직여요.",
            ],
            [
              "저장 완료",
              "같은 위치에 350ms 동안 체크를 그려요. 결과를 문장으로도 알려요.",
            ],
            [
              "저장 실패",
              "실패한 작업과 다음 행동을 함께 알려요. 입력한 값은 그대로 두고 버튼을 ‘다시 저장’으로 바꿔요.",
            ],
          ]}
        />
        <p className={common.note}>
          예시에서는 저장에 {saveDelay}ms가 걸려요. 실제 화면에서는 요청이
          끝나면 결과를 보여줘요.
        </p>
      </section>
    </div>
  )
}
