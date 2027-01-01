"use client"

import {
  useEffect,
  useId,
  useReducer,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react"
import { Bookmark, Minus, Plus, RotateCcw } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "../controls/alert"
import { Button } from "../controls/button"
import { Input } from "../controls/input"
import { NumberValue } from "../controls/number-value"
import { ProgressBar } from "../controls/progress-bar"
import { Slider } from "../controls/slider"
import { Switch } from "../controls/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../controls/tabs"
import { ToggleButton } from "../controls/toggle-button"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { cn } from "../controls/utils"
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
  const [books, setBooks] = useState(12)
  const [bookmarked, setBookmarked] = useState(false)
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
          버튼을 누른 채 밖으로 나가 손을 떼면 실행을 취소해요. 버튼 안에서 손을
          떼면 횟수가 올라가요.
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
                setBooks(12)
                setBookmarked(false)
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
          숫자가 늘면 위로, 줄면 아래로 450ms 동안 움직여요. 움직이는 중에도
          값을 바꿀 수 있어요.
        </p>
        <div className={common.demo} data-contrast={contrast}>
          <div className={styles.stepper} data-reduced={reduced}>
            <Button
              variant="weak"
              color="dark"
              size="icon"
              aria-label="읽은 책 한 권 줄이기"
              disabled={books === 0}
              onClick={() => setBooks((n) => n - 1)}
            >
              <Minus aria-hidden />
            </Button>
            <div role="status" aria-atomic="true">
              <span className={common.note}>읽은 책</span>
              <NumberValue
                value={books}
                unit="권"
                size="medium"
                motion={reduced ? "none" : "roll"}
              />
            </div>
            <Button
              variant="weak"
              color="dark"
              size="icon"
              aria-label="읽은 책 한 권 늘리기"
              onClick={() => setBooks((n) => n + 1)}
            >
              <Plus aria-hidden />
            </Button>
          </div>
        </div>
      </section>
      <section>
        <h2 id="check">동작 줄이기</h2>
        <p>
          북마크를 선택하면 아이콘만 잠깐 커져요. 위에서 ‘동작 줄이기’를 켜면
          크기는 그대로 두고 아이콘을 채워요.
        </p>
        <div className={styles.bookmark} data-reduced={reduced}>
          <ToggleButton
            icon={<Bookmark />}
            pressed={bookmarked}
            onPressedChange={setBookmarked}
          >
            북마크
          </ToggleButton>
        </div>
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
      <div className={cn(styles.period, common.segment)}>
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
            <span className="sr-only" role="status">
              {locked ? "현재 선택을 유지해요." : "값을 변경할 수 있어요."}
            </span>
          </div>
        </div>
      </section>
      <section>
        <h2 id="rules">상태의 조합</h2>
        <p>
          읽기 전용인 값은 선택해 복사할 수 있어요. Tab으로 이동하면 비활성
          입력란은 건너뛰어요.
        </p>
        <div className={styles.fields}>
          <label>
            읽기 전용
            <Input readOnly value="예약번호 1284" />
          </label>
          <label>
            비활성
            <Input disabled value="예약번호 1284" />
          </label>
        </div>
      </section>
      <section>
        <h2 id="check">취소와 복원</h2>
        <p>
          다른 기간으로 끌다가 Esc를 누르거나 영역 밖에서 놓아 보세요. 처음
          선택한 기간이 그대로 남아요.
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
                : "누르는 동안만 유리 효과가 보여요."}
            </span>
          </div>
        </div>
      </section>
      <section>
        <h2 id="rules">적용 범위</h2>
        <p>
          하단 탭은 기본 배경 위에 선택한 아이콘과 글자를 강조색으로 표시해요.
          누르거나 끌 때만 선택 표시가 떠올라요.
        </p>
        <p>일반 탭은 밑줄형과 채움형 모두 단색을 유지해요. 탭을 끌어 보세요.</p>
        <Tabs defaultValue="recent" className={styles.tabs}>
          <TabsList aria-label="읽은 글">
            <TabsTrigger value="recent">최근 글</TabsTrigger>
            <TabsTrigger value="saved">저장한 글</TabsTrigger>
          </TabsList>
          <TabsContent value="recent">아침 산책 기록</TabsContent>
          <TabsContent value="saved">동네 도서관 안내</TabsContent>
        </Tabs>
      </section>
      <section>
        <h2 id="check">효과 줄이기</h2>
        <p>동작이나 투명도를 줄이면 손잡이와 선택 표시를 단색으로 보여줘요.</p>
      </section>
    </div>
  )
}

export function FeedbackArticle() {
  const [state, dispatch] = useReducer(reduce, undefined, () => ({
    ...initialState(),
    failNext: true,
  }))
  const { status, pending, settings, saved } = state
  const [files, setFiles] = useState(1)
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
      ? "연결이 끊겨 저장하지 못했어요. 바꾼 설정은 그대로예요."
      : status === "saving"
        ? "저장 중이에요."
        : status === "success"
          ? "알림 설정을 저장했어요."
          : ""
  return (
    <div className={common.article} style={contrast ? style : undefined}>
      <section>
        <h2 id="save">저장과 재시도</h2>
        <p>
          알림음을 바꾸고 저장해 보세요. 첫 저장에 실패해도 바꾼 설정으로 다시
          시도할 수 있어요.
        </p>
        <div className={common.demo} data-contrast={contrast}>
          <div
            data-direction="1"
            data-reduced={reduced}
            className={styles.feedback}
          >
            <div className={styles.setting}>
              <label htmlFor={id}>알림음</label>
              <Switch
                id={id}
                sample
                direction="1"
                checked={settings.enabled}
                disabled={!!pending}
                onCheckedChange={(value) => {
                  dispatch({ type: "enabled", value })
                  dispatch({ type: "failNext", value: true })
                }}
              />
            </div>
            <div className={styles.save}>
              <Button
                type="button"
                direction="1"
                variant="long"
                status={status}
                aria-busy={!!pending}
                disabled={!changed && status === "idle"}
                aria-disabled={!changed && status === "success"}
                onClick={() => dispatch({ type: "save", source: "long" })}
              >
                {status === "error" ? "다시 저장" : "저장"}
              </Button>
              <p
                role="status"
                aria-atomic="true"
                className={status === "error" ? styles.message : "sr-only"}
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
          버튼을 누르면 면이 작아지고, 저장이 끝나면 체크 표시가 나타나요.
          결과가 분명하면 같은 안내를 한 번 더 띄우지 않아요.
        </p>
      </section>
      <section>
        <h2 id="progress">기다리는 동안</h2>
        <p>
          사진 네 장 중 한 장을 보내면 25%예요. 전체 분량을 모를 때는 ‘사진 확인
          중’처럼 작업 이름을 알려요.
        </p>
        <div className={common.demo}>
          <div className={styles.transfer}>
            <ProgressBar label="사진 전송" value={files} max={4} />
            <Button
              variant="weak"
              color="dark"
              size="sm"
              onClick={() => setFiles((n) => (n === 4 ? 0 : n + 1))}
            >
              {files === 4 ? "다시 시작" : "다음 사진"}
            </Button>
          </div>
        </div>
      </section>
      <section>
        <h2 id="loading">결과와 복구</h2>
        <p>
          전송이 끝났다는 알림은 잠시 보여줘요. 파일을 다시 골라야 한다면 원인과
          해결 방법을 해당 파일 가까이에 남겨요.
        </p>
        <Alert variant="danger" role="group">
          <AlertTitle>사진을 보낼 수 없어요</AlertTitle>
          <AlertDescription>10MB 이하의 사진을 선택해 주세요.</AlertDescription>
        </Alert>
      </section>
    </div>
  )
}
