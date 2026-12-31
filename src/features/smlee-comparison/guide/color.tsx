"use client"

import { useEffect, useId, useState } from "react"
import Link from "next/link"

import { Button, Slider, Switch } from "../controls"
import { Meter } from "../controls/meter"
import { saveDelay } from "../state"
import { useAppearance, useCopy } from "./article-tools"
import styles from "./color.module.css"
import { buttonContrast, getGuideColors } from "./palette"

function Example() {
  const id = useId()
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(60)
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle")
  const saving = status === "saving"
  useEffect(() => {
    if (!saving) return
    const timer = window.setTimeout(() => setStatus("success"), saveDelay)
    return () => window.clearTimeout(timer)
  }, [saving])

  return (
    <div className={styles.example}>
      <div className={styles.settings}>
        <div className={styles.row}>
          <label htmlFor={id}>알림음</label>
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
        <div className={styles.row}>
          <span aria-hidden="true">음량</span>
          <Slider
            sample
            direction="1"
            aria-label="음량"
            aria-valuetext={volume + "%"}
            value={[volume]}
            step={5}
            disabled={saving}
            onValueChange={([next]) => {
              setVolume(next)
              setStatus("idle")
            }}
          />
          <span aria-hidden="true" className={styles.value}>
            {volume}%
          </span>
        </div>
      </div>
      <div className={styles.action}>
        <Button
          type="button"
          variant="short"
          direction="1"
          status={status}
          onClick={() => setStatus("saving")}
        >
          저장
        </Button>
        <span role="status" className={styles.visuallyHidden}>
          {saving
            ? "저장 중이에요."
            : status === "success"
              ? "저장했어요."
              : ""}
        </span>
      </div>
    </div>
  )
}

function RoleList({ colors }: { colors: ReturnType<typeof getGuideColors> }) {
  const { copyButton, result } = useCopy()
  return (
    <>
      <dl className={styles.roles}>
        {colors.map(({ name: role, label, value }) => {
          return (
            <div key={role} className={styles.role}>
              <dt>
                <span
                  aria-hidden="true"
                  className={styles.swatch}
                  style={{ background: value }}
                />
                <span>
                  {label}
                  {copyButton(role, role + " 이름 복사", "name", role)}
                </span>
              </dt>
              <dd>
                {copyButton(
                  role,
                  label + " " + value + " 복사",
                  "value",
                  value
                )}
              </dd>
            </div>
          )
        })}
      </dl>
      <p className={styles.notice} role="status">
        {result &&
          (result.copied
            ? result.kind === "name"
              ? "토큰 이름을 복사했어요."
              : "색상값을 복사했어요."
            : "자동 복사가 안 돼요. 선택한 텍스트를 직접 복사해 주세요.")}
      </p>
    </>
  )
}

const buttonColors = [
  ["primary", "저장", "임시 저장"],
  ["dark", "확인", "나중에"],
  ["success", "승인", "승인 내역"],
  ["danger", "삭제", "목록에서 제거"],
  ["light", "가입", "도움말"],
] as const

function ButtonColors() {
  const [choice, setChoice] = useState("")
  return (
    <>
      <div className={styles.samples}>
        <span>색상</span>
        <span>Fill</span>
        <span>Weak</span>
        {buttonColors.map(([color, main, secondary]) => (
          <div key={color} className={styles.sample} data-color={color}>
            <span>{color[0].toUpperCase() + color.slice(1)}</span>
            {(["fill", "weak"] as const).map((variant) => {
              const label = variant === "fill" ? main : secondary
              return (
                <Button
                  key={variant}
                  type="button"
                  direction="1"
                  size="sm"
                  variant={variant}
                  color={color}
                  onClick={() =>
                    setChoice(label + " · " + variant + " " + color)
                  }
                >
                  {label}
                </Button>
              )
            })}
          </div>
        ))}
      </div>
      <p className={styles.choice} role="status">
        {choice || "버튼을 누르면 스타일과 색상 이름을 볼 수 있어요."}
      </p>
    </>
  )
}

export function ColorArticle() {
  const { tools, theme, contrast, palette, style } = useAppearance()
  const ratios = buttonContrast(theme, contrast)
  return (
    <div className={styles.article}>
      <section>
        <h2 id="usage">색상 사용법</h2>
        <p>
          저장 버튼과 켜진 스위치, 음량 막대의 채운 부분에 <code>primary</code>
          를 써요.
        </p>

        {tools}
        <div
          className={styles.preview}
          style={{ ...style, colorScheme: theme }}
          data-theme={theme}
          data-contrast={contrast}
        >
          <div className={styles.token}>
            <span aria-hidden="true" />
            <code>primary</code>
            <code>{palette.primary}</code>
          </div>
          <div data-direction="1" data-reduced="false">
            <Example />
          </div>
        </div>
        <p>
          버튼 글자에는 <code>on-primary</code>를 써요. 흰색을 고정하면 어두운
          화면에서 밝은 파란색과 구분하기 어려워요.
        </p>
      </section>
      <section>
        <h2 id="roles">역할별 색상</h2>
        <p>
          토큰 이름이나 색상값을 누르면 복사할 수 있어요. 위에서 화면 밝기를
          바꿔 보세요.
        </p>
        <div
          className={styles.preview}
          style={{ ...style, colorScheme: theme }}
          data-theme={theme}
        >
          <ButtonColors />
          <div className={styles.usage}>
            <span>85GB 사용 · 한도 임박</span>
            <Meter aria-label="저장 공간" unit="GB" value={85} />
            <span>105GB 사용 · 5GB 초과</span>
            <Meter aria-label="저장 공간" unit="GB" value={105} />
          </div>
        </div>
        <p>
          주요 동작은 Fill, 보조 동작은 Weak로 표시해요. 임시 저장이 끝나면 파란
          버튼에 체크를 표시해요. 승인처럼 성공을 강조할 때는 녹색을 써요.
        </p>
        <p>
          사용량이 한도에 가까워지면 노란색, 넘으면 빨간색으로 표시해요. 오류
          문구에는 글자가 잘 읽히도록 별도의 <code>error</code> 색을 써요.
        </p>
        <p>
          <Link className={styles.link} href="/components/view/button">
            버튼 색상 비교하기
          </Link>{" "}
          ·{" "}
          <Link className={styles.link} href="/components/view/meter">
            사용량 확인하기
          </Link>
        </p>
        <RoleList
          key={theme + contrast}
          colors={getGuideColors(theme, contrast)}
        />
      </section>
      <section>
        <h2 id="contrast">글자 대비</h2>
        <p>
          버튼 글자와 배경의 대비를 비교해요. 일반 크기 글자의 기준은
          4.5:1이에요.
        </p>
        <dl className={styles.ratios}>
          <div>
            <dt>평소</dt>
            <dd>{ratios.rest.toFixed(2)}:1</dd>
          </div>
          <div>
            <dt>가리키거나 누를 때</dt>
            <dd>{ratios.pressed.toFixed(2)}:1</dd>
          </div>
        </dl>
        <p>
          {ratios.rest < 4.5
            ? "흰 글자와 파란 배경은 평소와 누를 때 모두 일반 글자 기준에 못 미쳐요."
            : "버튼을 누를 때도 글자와 배경의 대비가 일반 글자 기준을 충족해요."}
        </p>
      </section>
    </div>
  )
}
