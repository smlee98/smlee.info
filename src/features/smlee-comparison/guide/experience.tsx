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
          Tab으로 초점을 옮기고 방향키로 음량을 조절해 보세요. 양옆의 버튼으로도
          같은 값을 바꿀 수 있어요.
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
            <button
              type="button"
              aria-label="음량 5% 낮추기"
              onClick={() => setVolume(volume - 5)}
              disabled={volume === 0}
            >
              <Minus size={20} aria-hidden />
            </button>
            <Slider
              sample
              direction="1"
              aria-label="음량"
              aria-valuetext={volume + "%"}
              value={[volume]}
              step={5}
              onValueChange={([value]) => setVolume(value)}
            />
            <button
              type="button"
              aria-label="음량 5% 높이기"
              onClick={() => setVolume(volume + 5)}
              disabled={volume === 100}
            >
              <Plus size={20} aria-hidden />
            </button>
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
            <dd>작은 요소도 최소 44×44px의 조작 영역을 확보해요.</dd>
          </div>
          <div>
            <dt>키보드 초점</dt>
            <dd>
              현재 위치를 2px 선으로 표시해요. 창을 닫으면 열었던 곳으로 초점이
              돌아와요.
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
          글자를 200%로 키워도 내용이 겹치지 않게 해요. 동작 줄이기를 켜면 크기
          변화 대신 선이나 색으로 눌림을 알려요.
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
          밝은 화면과 어두운 화면에서 배경과 글자색이 어떻게 달라지는지 비교해
          보세요.
        </p>
        {tools}
        <div className={shared.demo} style={style} data-contrast={contrast}>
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
            <p>
              {enabled
                ? "새 댓글이 달리면 소리가 나요."
                : "새 댓글이 달려도 소리가 나지 않아요."}
            </p>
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
          배경과 글자색은 한 쌍으로 바꿔요. 기본 배경에는 <code>text</code>를,
          강조색 위에는 <code>on-primary</code>를 써요.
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
        <p>
          테마가 바뀌어도 사용자가 선택한 값은 유지해요. 예시에서 알림음을 켜고
          화면 밝기를 바꿔 보세요.
        </p>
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
          저장에 실패했을 때 두 문구가 다음 행동을 얼마나 구체적으로 알려주는지
          비교해 보세요.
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
            className={styles.message}
            data-error={status === "error"}
            role="status"
            aria-atomic="true"
          >
            {message}
          </p>
          <Button
            type="button"
            variant="long"
            direction="1"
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
        <p className={shared.note}>첫 저장은 실패하고 다시 누르면 저장돼요.</p>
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
            <dd>‘알림 설정을 저장했어요’처럼 무엇이 바뀌었는지 알려요.</dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="check">오류 안내</h2>
        <p>
          이유와 해결 방법을 함께 알려요. 예를 들어 ‘닉네임을 두 글자 이상
          입력해 주세요’라고 쓰면 바로 고칠 수 있어요.
        </p>
      </section>
    </div>
  )
}
