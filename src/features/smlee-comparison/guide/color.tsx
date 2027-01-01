"use client"

import { useAppearance, useCopy } from "./article-tools"
import styles from "./color.module.css"
import { buttonContrast, getGuideColors } from "./palette"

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
      <p
        className={result?.copied ? styles.visuallyHidden : styles.notice}
        role="status"
      >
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

export function ColorArticle() {
  const { tools, theme, contrast, palette, style } = useAppearance()
  const ratios = buttonContrast(theme, contrast)
  return (
    <div className={styles.article}>
      <section>
        <h2 id="usage">색상 사용법</h2>
        <p>
          화면이 밝아지거나 어두워져도 색상의 역할은 같아요. 강조 배경은{" "}
          <code>primary</code>, 글자는 <code>on-primary</code>로 정해요.
        </p>
        {tools}
        <div className={styles.preview} style={style}>
          <span aria-hidden="true">Aa</span>
          <dl>
            {(["primary", "on-primary"] as const).map((name) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{palette[name]}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p>
          성공이나 위험을 강조할 때는 진한 배경을 써요. 보조 동작은 옅은 배경에
          같은 계열의 글자색을 써요.
        </p>
        <dl className={styles.states} style={{ ...style, colorScheme: theme }}>
          <div>
            <dt>성공</dt>
            <dd>예약 완료</dd>
            <dd>예약 내역 보기</dd>
          </div>
          <div>
            <dt>위험</dt>
            <dd>영구 삭제</dd>
            <dd>목록에서 제거</dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="roles">역할별 색상</h2>
        <RoleList
          key={theme + contrast}
          colors={getGuideColors(theme, contrast)}
        />
      </section>
      <section>
        <h2 id="contrast">글자 대비</h2>
        <p>
          강조색 버튼의 글자와 배경을 비교해요. 일반 크기 글자의 대비 기준은
          4.5:1이에요.
        </p>
        <dl className={styles.ratios}>
          <div>
            <dt>평소</dt>
            <dd>{ratios.rest.toFixed(2)}:1</dd>
          </div>
          <div>
            <dt>마우스를 올리거나 누를 때</dt>
            <dd>{ratios.pressed.toFixed(2)}:1</dd>
          </div>
        </dl>
        <p>
          {ratios.rest < 4.5 && ratios.pressed < 4.5
            ? "두 상태 모두 기준보다 낮아요."
            : ratios.pressed < 4.5
              ? "가리키거나 누를 때는 기준보다 낮아요."
              : "두 상태 모두 기준을 충족해요."}
        </p>
      </section>
    </div>
  )
}
