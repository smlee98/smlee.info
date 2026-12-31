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
import { buttonContrast } from "./palette"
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
          Tab으로 음량 손잡이에 초점을 옮기고 방향키를 눌러 보세요. 한 번에 5%씩
          바뀌어요. 끌기 어려울 때는 양쪽 버튼으로도 조절할 수 있어요.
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
        <p>
          Home과 End는 음량을 각각 0%와 100%로 옮겨요. Shift + Tab으로 앞 항목에
          돌아가고, 스위치에서 Space를 눌러 알림음을 켜거나 꺼 보세요.
        </p>
      </section>
      <section>
        <h2 id="rules">초점과 조작 영역</h2>
        <dl className={shared.rules}>
          <div>
            <dt>터치 영역</dt>
            <dd>
              작은 버튼의 면은 높이 36px이지만 터치 영역은 최소 44×44px이에요.
              음량 손잡이는 36×24px이고, 양옆 4px과 위아래 10px까지 터치할 수
              있어요.
            </dd>
          </div>
          <div>
            <dt>키보드 초점</dt>
            <dd>
              기본은 바깥으로 3px 띄운 2px 선이에요. 손잡이가 떠오를 때는 간격을
              9px로 넓혀요.
            </dd>
          </div>
          <div>
            <dt>이름과 값</dt>
            <dd>
              보조 기술에는 ‘음량’이라는 이름과 ‘40%’처럼 현재 값을 따로
              전달해요. 스위치는 이름을 유지하고 켜짐과 꺼짐을 상태로 알려요.
            </dd>
          </div>
        </dl>
        <p>
          입력칸은 Tab으로 이동해요.{" "}
          <Link className={styles.inlineLink} href="/components/view/select">
            선택 목록
          </Link>
          은 Enter로 열고 방향키로 이동해요.{" "}
          <Link className={styles.inlineLink} href="/components/view/tabs">
            탭
          </Link>
          은 좌우 방향키로 바꾸고 Home과 End로 처음과 끝에 이동해요.
        </p>
        <p>
          목록이나{" "}
          <Link className={styles.inlineLink} href="/components/view/command">
            명령 창
          </Link>
          에서 Esc를 누르면 선택을 바꾸지 않고 닫혀요. 초점은 열었던 버튼으로
          돌아가요.
        </p>
      </section>
      <section>
        <h2 id="check">보조 설정</h2>
        <p>
          글자를 200%로 키워도 이름과 조작부가 겹치지 않는지 확인해요. 기기에서
          동작 줄이기를 켰을 때는 버튼의 크기 대신 안쪽 선으로 누름을 표시해요.
        </p>
        <Link className={shared.link} href={documents.theme.href}>
          테마 살펴보기 <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </div>
  )
}

export function ThemeArticle() {
  const { tools, style, theme, contrast, palette } = useAppearance()
  const ratios = buttonContrast(theme, contrast)
  const [enabled, setEnabled] = useState(false)
  const id = useId()
  return (
    <div className={shared.article}>
      <section>
        <h2 id="example">테마 비교</h2>
        <p>
          예시의 밝기를 바꾸고 알림음을 켜고 꺼 보세요. 선택한 설정은 유지되고,
          버튼의 배경과 글자색이 함께 달라져요.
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
        <p>
          밝기를 바꾸면 이 예시와 아래 색상값에만 적용돼요. 사이트 전체의 화면
          모드는 상단에서 바꿀 수 있어요.
        </p>
      </section>
      <section>
        <h2 id="rules">역할별 색상</h2>
        <p>
          화면의 바탕과 글자는 <code>paper</code>와 <code>ink</code>를 함께
          써요. 주요 버튼은 <code>primary</code>와 <code>on-primary</code>가 한
          쌍이에요.
        </p>
        <dl className={shared.rules}>
          {(["paper", "ink", "primary", "on-primary"] as const).map((name) => (
            <div key={name}>
              <dt>
                <code>{name}</code>
              </dt>
              <dd className={styles.swatch}>
                <span style={{ backgroundColor: palette[name] }} aria-hidden />
                {palette[name]}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 id="check">설정 유지</h2>
        <p>
          알림음을 켠 뒤 예시의 화면 밝기를 바꿔 보세요. 스위치는 켜진 상태로
          남고 버튼에는 ‘소리 끄기’가 표시돼요. 화면의 색이 바뀌어도 알림 설정은
          그대로예요.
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
          같은 알림 설정에 두 가지 문구를 써 봤어요. 버튼을 눌러 저장에 실패했을
          때 어떤 안내가 더 이해하기 쉬운지 비교해 보세요.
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
        <p className={shared.note}>
          첫 저장은 실패하고 다시 누르면 저장돼요. 이 예시에서만 설정을 바꿔요.
        </p>
      </section>
      <section>
        <h2 id="rules">행동을 담은 문장</h2>
        <dl className={shared.rules}>
          <div>
            <dt>버튼</dt>
            <dd>
              ‘알림 설정 저장’처럼 대상과 행동을 함께 써요. ‘확인’만 쓰면 창을
              닫는지 설정을 저장하는지 알기 어려워요.
            </dd>
          </div>
          <div>
            <dt>완료</dt>
            <dd>
              ‘알림 설정을 저장했어요’처럼 바뀐 내용을 알려요. 같은 문장을 여러
              곳에 반복하지 않아요.
            </dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="check">오류 안내</h2>
        <p>
          실패한 이유와 남아 있는 내용을 먼저 알려줘요. ‘다시 저장’처럼 다음
          행동을 버튼에 적고, 이미 입력한 값은 그대로 두세요.
        </p>
        <p>
          <Link className={styles.inlineLink} href="/components/view/input">
            닉네임 입력
          </Link>
          에서 한 글자만 쓰고 초점을 옮기면 ‘닉네임을 두 글자 이상 입력해
          주세요’라고 알려요. 입력칸 아래에 원인과 수정 방법을 적고, 값을 고치면
          안내도 바로 바꿔요.
        </p>
        <p>
          저장에 실패한 뒤 문구를 바꿔 보세요. 댓글 알림의 선택이 유지되고, 다시
          누르면 완료 안내가 보여요.
        </p>
      </section>
    </div>
  )
}
