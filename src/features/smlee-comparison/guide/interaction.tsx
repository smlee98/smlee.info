"use client"

import {
  useEffect,
  useId,
  useReducer,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "../controls/button"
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
          누르는 순간과 손을 뗀 순간을 구분해요. 횟수는 손을 뗄 때 올라가요.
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
        <h2 id="rules">움직임의 속도</h2>
        <p>
          누를 때는 바로 반응하고 놓을 때는 자연스럽게 돌아와요. 복원이 끝나기
          전에도 다음 입력을 받아요.
        </p>
      </section>
      <section>
        <h2 id="check">동작 줄이기</h2>
        <p>
          움직임을 줄여도 입력을 받았다는 신호는 남겨요. 예를 들어 크기 대신
          테두리로 누른 상태를 보여줘요.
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
          누름은 손을 떼면 끝나고, 선택은 다른 값을 고를 때까지 유지돼요. 선택한
          기간을 길게 눌러 보세요.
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
        <p>
          선택한 값은 그대로 보여주면서 지금 조작할 수 있는지 구분해요. 예를
          들어 읽기 전용이면 내용을 복사할 수 있고, 비활성 상태라면 초점도 받지
          않아요.
        </p>
      </section>
      <section>
        <h2 id="check">취소와 복원</h2>
        <p>
          선택을 바꾸다 취소하면 처음 값으로 돌아가요. 기간을 끌다가 영역 밖에서
          놓아 보세요.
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
        <p>음량을 조절해 보세요. 손잡이가 떠올라도 막대의 색은 그대로예요.</p>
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
      </section>
      <section>
        <h2 id="rules">적용 범위</h2>
        <p>
          손잡이와 분할 선택의 표시에는 조작 중에만 유리 효과를 써요. 하단 탭은
          기본 배경 위에 현재 위치를 강조색으로 강조하고, 누르거나 끌 때만 선택
          표시가 떠올라요. 일반 탭은 밑줄형과 채움형 모두 단색을 유지해요.
        </p>
      </section>
      <section>
        <h2 id="check">효과 줄이기</h2>
        <p>동작이나 투명도를 줄여도 선택한 위치와 값은 분명하게 보여요.</p>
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
      <section>
        <h2 id="save">저장과 재시도</h2>
        <p>
          알림음을 바꾸고 ‘다음 저장 실패’를 켜 보세요. 저장에 실패해도 바꾼
          값으로 다시 시도할 수 있어요.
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
      </section>
      <section>
        <h2 id="example">바로 반응하기</h2>
        <p>
          누르는 순간에는 입력을 받았다는 신호를 보내요. 저장이 끝난 뒤에야
          성공을 알려요.
        </p>
      </section>
      <section>
        <h2 id="progress">기다리는 동안</h2>
        <p>
          전체 분량을 알면 진행률을 보여줘요. 모르면 ‘저장 중이에요’처럼 지금
          하는 일을 알려요.
        </p>
      </section>
      <section>
        <h2 id="loading">결과와 복구</h2>
        <p>
          확인만 하면 되는 알림은 잠시 후 사라져도 돼요. 수정할 내용이 있다면
          해결할 때까지 안내를 남겨요.
        </p>
      </section>
    </div>
  )
}
