"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"
import { ArrowRight, Minus, Plus } from "lucide-react"

import {
  Button,
  Slider,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
} from "../controls"
import { Alert, AlertDescription, AlertTitle } from "../controls/alert"
import { saveDelay } from "../state"
import { useAppearance } from "./article-tools"
import shared from "./article.module.css"
import styles from "./experience.module.css"
import { buttonContrast, getGuideColors } from "./palette"
import { documents } from "./topics"

export function AccessibilityArticle() {
  const { contrast, style } = useAppearance()
  const [volume, setVolume] = useState(40)
  const [showArea, setShowArea] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const id = useId()
  return (
    <div
      className={shared.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">키보드로 조작하기</h2>
        <p>
          Tab으로 음량에 초점을 맞춰 보세요. 방향키로 5%씩 조절하고 Home과 End로
          최솟값과 최댓값에 이동해요.
        </p>
        <div className={shared.demo} data-direction="1" data-reduced="false">
          <div className={styles.setting}>
            <label htmlFor={id}>알림음</label>
            <Switch
              id={id}
              checked={enabled}
              onCheckedChange={setEnabled}
              direction="1"
              sample
            />
          </div>
          <div className={styles.setting}>
            <span>음량</span>
            <span>{volume}%</span>
          </div>
          <div className={styles.volume} data-area={showArea}>
            <Button
              type="button"
              variant="weak"
              color="dark"
              size="icon-sm"
              aria-label="음량 5% 낮추기"
              onClick={() => setVolume(volume - 5)}
              disabled={volume === 0}
            >
              <Minus size={20} aria-hidden />
            </Button>
            <Slider
              sample
              direction="1"
              aria-label="음량"
              aria-valuetext={volume + "%"}
              value={[volume]}
              step={5}
              onValueChange={([value]) => setVolume(value)}
            />
            <Button
              type="button"
              variant="weak"
              color="dark"
              size="icon-sm"
              aria-label="음량 5% 높이기"
              onClick={() => setVolume(volume + 5)}
              disabled={volume === 100}
            >
              <Plus size={20} aria-hidden />
            </Button>
          </div>
          <button
            className={styles.area}
            type="button"
            aria-pressed={showArea}
            onClick={() => setShowArea(!showArea)}
          >
            조작 영역 표시
          </button>
        </div>
      </section>
      <section>
        <h2 id="rules">초점과 조작 영역</h2>
        <dl className={shared.rules}>
          <div>
            <dt>터치 영역</dt>
            <dd>36px 버튼도 44×44px 안에서는 누를 수 있어요.</dd>
          </div>
          <div>
            <dt>키보드 초점</dt>
            <dd>
              초점을 2px 선으로 표시해요. 삭제를 취소하면 삭제 버튼으로,
              확정하면 다음 항목으로 초점을 옮겨요.
            </dd>
          </div>
          <div>
            <dt>이름과 값</dt>
            <dd>
              보조 기술에 ‘음량’처럼 이름을, ‘40%’처럼 현재 값을 따로 알려요.
            </dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="check">보조 설정</h2>
        <p>
          글자를 200%로 키웠을 때 버튼 이름과 값이 모두 보이는지 확인해요.
          동작을 줄여도 북마크를 선택하면 아이콘이 채워져요.
        </p>
      </section>
    </div>
  )
}

export function ThemeArticle() {
  const { tools, style, theme, contrast } = useAppearance()
  const colors = getGuideColors(theme, contrast).filter(({ name }) =>
    ["background", "text", "primary", "on-primary"].includes(name)
  )
  const ratios = buttonContrast(theme, contrast)
  const [enabled, setEnabled] = useState(false)
  const id = useId()
  return (
    <div className={shared.article}>
      <section>
        <h2 id="example">테마 비교</h2>
        <p>
          알림음을 켜고 화면 밝기를 바꿔 보세요. 선택은 유지되고 배경과 글자색이
          함께 바뀌어요.
        </p>
        {tools}
        <div
          className={shared.demo}
          style={{ ...style, colorScheme: theme }}
          data-contrast={contrast}
        >
          <div data-direction="1" data-reduced="false" className={styles.theme}>
            <div className={styles.setting}>
              <label htmlFor={id}>알림음</label>
              <Switch
                id={id}
                sample
                direction="1"
                checked={enabled}
                onCheckedChange={setEnabled}
              />
            </div>
            <Alert variant="warning" role="group">
              <AlertTitle>방해 금지 시간</AlertTitle>
              <AlertDescription>
                밤 10시부터 오전 8시까지는 소리가 나지 않아요.
              </AlertDescription>
            </Alert>
            <div className={styles.themeFooter}>
              <div>
                <span>버튼 글자 대비</span>
                <strong>{ratios.rest.toFixed(2)}:1</strong>
              </div>
              <Button
                variant="short"
                direction="1"
                type="button"
                onClick={() => setEnabled(!enabled)}
              >
                {enabled ? "소리 끄기" : "소리 켜기"}
              </Button>
            </div>
          </div>
        </div>
      </section>
      <section>
        <h2 id="rules">역할별 색상</h2>
        <p>
          기본 배경에는 <code>text</code>를, 강조색 위에는{" "}
          <code>on-primary</code>를 써요. 주의 안내는 아이콘과 제목을 함께
          보여줘요.
        </p>
        <dl className={shared.rules}>
          {colors.map(({ name, value }) => (
            <div key={name}>
              <dt>
                <code>{name}</code>
              </dt>
              <dd className={styles.swatch}>
                <span style={{ backgroundColor: value }} aria-hidden />
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 id="check">설정 유지</h2>
        <p>테마를 바꿔도 선택한 값과 입력 중인 내용, 키보드 초점은 유지해요.</p>
        <Link className={shared.link} href={`${documents.color.href}#contrast`}>
          글자 대비 살펴보기 <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </div>
  )
}

export function WritingArticle() {
  const { contrast, style } = useAppearance()
  const [specific, setSpecific] = useState(true)
  const [enabled, setEnabled] = useState(true)
  const [status, setStatus] = useState<
    "idle" | "saving" | "error" | "retrying" | "success"
  >("idle")
  const id = useId()
  const saving = status === "saving" || status === "retrying"
  useEffect(() => {
    if (!saving) return
    const timer = window.setTimeout(
      () => setStatus(status === "saving" ? "error" : "success"),
      saveDelay
    )
    return () => window.clearTimeout(timer)
  }, [saving, status])
  const label = specific
    ? status === "error" || status === "retrying"
      ? "다시 저장"
      : "알림 설정 저장"
    : "확인"
  const message = saving
    ? "저장 중이에요."
    : status === "success"
      ? "알림 설정을 저장했어요."
      : status === "error"
        ? specific
          ? "연결이 끊겨 저장하지 못했어요. 변경한 내용은 그대로예요."
          : "오류가 발생했어요."
        : ""
  return (
    <div
      className={shared.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">문구 바꾸기</h2>
        <p>
          첫 저장에 실패하면 문구를 바꿔 보세요. 같은 상황에서 무엇을 다시
          시도할 수 있는지 비교해요.
        </p>
        <ToggleGroup
          type="single"
          data-kind="view"
          value={specific ? "specific" : "short"}
          aria-label="안내 문구"
          onValueChange={(value) => {
            if (value) setSpecific(value === "specific")
          }}
        >
          <ToggleGroupItem value="short">짧은 문구</ToggleGroupItem>
          <ToggleGroupItem value="specific">구체적인 문구</ToggleGroupItem>
        </ToggleGroup>
        <div className={shared.demo} data-direction="1" data-reduced="false">
          <div className={styles.setting}>
            <label htmlFor={id}>댓글 알림</label>
            <Switch
              id={id}
              sample
              direction="1"
              checked={enabled}
              disabled={saving}
              onCheckedChange={(next) => {
                setEnabled(next)
                setStatus("idle")
              }}
            />
          </div>
          <p
            className={status === "error" ? styles.message : "sr-only"}
            role="status"
            aria-atomic="true"
          >
            {message}
          </p>
          <Button
            type="button"
            className={styles.save}
            variant="long"
            direction="1"
            aria-busy={saving}
            aria-disabled={status === "success"}
            status={
              saving
                ? "saving"
                : status === "success" || status === "error"
                  ? status
                  : "idle"
            }
            onClick={() =>
              setStatus(status === "error" ? "retrying" : "saving")
            }
          >
            {label}
          </Button>
        </div>
      </section>
      <section>
        <h2 id="rules">행동을 담은 문장</h2>
        <dl className={shared.rules}>
          <div>
            <dt>행동</dt>
            <dd>
              ‘확인’처럼 모호한 표현 대신 ‘알림 설정 저장’처럼 대상과 행동을
              함께 써요.
            </dd>
          </div>
          <div>
            <dt>결과</dt>
            <dd>체크 표시로 저장 결과가 보이면 같은 문장을 반복하지 않아요.</dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="check">오류 안내</h2>
        <p>
          입력 조건을 알려주면 바로 고칠 수 있어요. ‘닉네임을 두 글자 이상
          입력해 주세요’처럼 필요한 글자 수를 알려요.
        </p>
      </section>
    </div>
  )
}
