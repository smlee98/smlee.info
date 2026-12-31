"use client"

import { useId, useState } from "react"

import { Button, Checkbox, Input } from "../controls"
import { SearchEmpty } from "../controls/empty-state"
import { Fieldset } from "../controls/fieldset"
import { NumberField } from "../controls/number-field"
import { SearchField } from "../controls/search-field"
import styles from "./form-examples.module.css"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

function exampleSource(
  name: string,
  { disabled = false, initial = "", submitOnly = false } = {}
) {
  switch (name) {
    case "NotificationForm":
      return `"use client"

import { useId } from "react"
import { Checkbox } from "${base}/controls"
import { Fieldset } from "${base}/controls/fieldset"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/form-examples.module.css"

export function NotificationForm() {
  const disabled = ${disabled}
  const id = useId()
  return (
    <PreviewSurface>
      <Fieldset
        legend="알림 받기"
        disabled={disabled}
        help={disabled ? "관리자만 알림 설정을 변경할 수 있어요." : undefined}
        className={styles.form}
      >
        {["새 댓글", "답글"].map((name, index) => (
          <label key={name} className={styles.choice} htmlFor={id + index}>
            <Checkbox
              id={id + index}
              defaultChecked={index === 0}
              disabled={disabled}
            />
            {name}
          </label>
        ))}
      </Fieldset>
    </PreviewSurface>
  )
}`
    case "ArtworkForm":
      return `"use client"

import { useId, useState } from "react"
import { Button, Input } from "${base}/controls"
import { Fieldset } from "${base}/controls/fieldset"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/form-examples.module.css"

export function ArtworkForm() {

  const id = useId()
  const [title, setTitle] = useState("")
  const [year, setYear] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const invalidTitle = submitted && title.trim().length < 3
  const invalidYear = submitted && !/^\\d{4}$/.test(year)
  return (
    <PreviewSurface>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(true)
        }}
      >
        <Fieldset
          legend="작품 등록"
          help="제목은 세 글자 이상, 제작 연도는 네 자리로 입력해 주세요."
        >
          <label htmlFor={id + "-title"}>작품 제목</label>
          <Input
            id={id + "-title"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-required
            aria-invalid={invalidTitle}
            aria-describedby={invalidTitle ? id + "-title-error" : undefined}
          />
          {invalidTitle && (
            <p role="alert" id={id + "-title-error"}>
              제목을 세 글자 이상 입력해 주세요.
            </p>
          )}
          <label htmlFor={id + "-year"}>제작 연도</label>
          <Input
            id={id + "-year"}
            inputMode="numeric"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-required
            aria-invalid={invalidYear}
            aria-describedby={invalidYear ? id + "-year-error" : undefined}
          />
          {invalidYear && (
            <p role="alert" id={id + "-year-error"}>
              제작 연도를 네 자리로 입력해 주세요.
            </p>
          )}
        </Fieldset>
        <Button size="sm" variant="weak" color="primary" type="submit">
          등록 내용 확인
        </Button>
        {submitted && !invalidTitle && !invalidYear && (
          <output>
            {title} · {year}년
          </output>
        )}
      </form>
    </PreviewSurface>
  )
}`
    case "AlbumSearch":
      return `"use client"

import { useState } from "react"
import { SearchField } from "${base}/controls/search-field"
import { SearchEmpty } from "${base}/controls/empty-state"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/form-examples.module.css"

const records = [
  ["밤의 강", "재즈"],
  ["해변에서", "포크"],
  ["새벽 산책", "재즈"],
  ["오후 연습", "클래식"],
  ["작은 정원", "포크"],
]

export function AlbumSearch() {
  const initial = ${JSON.stringify(initial)}
  const submitOnly = ${submitOnly}
  const [value, setValue] = useState(initial)
  const [query, setQuery] = useState(initial)
  const results = records.filter((record) =>
    record.join(" ").includes(query.trim())
  )
  return (
    <PreviewSurface>
      <div className={styles.form}>
        <SearchField
          label="음반 검색"
          placeholder="제목 또는 장르"
          value={value}
          onChange={setValue}
          onSearch={setQuery}
          count={results.length}
          submitOnly={submitOnly}
        />
        {results.length ? (
          <ul className={styles.albums}>
            {results.map(([title, genre]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{genre}</span>
              </li>
            ))}
          </ul>
        ) : (
          <SearchEmpty description="다른 제목이나 장르로 검색해 보세요." />
        )}
      </div>
    </PreviewSurface>
  )
}`
    case "PrintQuantity":
      return `"use client"

import { useState } from "react"
import { NumberField } from "${base}/controls/number-field"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/form-examples.module.css"

export function PrintQuantity() {
  const [quantity, setQuantity] = useState(99)
  return (
    <PreviewSurface>
      <div className={styles.form}>
        <strong>인쇄 수량</strong>
        <NumberField
          label="인쇄 수량"
          value={quantity}
          onChange={setQuantity}
          min={1}
          max={1200}
          unit="부"
        />
        <p>1~1,200부까지 한 부씩 조절해요.</p>
        <output>
          인쇄 비용{" "}
          <strong>{(quantity * 400).toLocaleString("ko-KR")}원</strong>
        </output>
      </div>
    </PreviewSurface>
  )
}`
    case "PrintBudget":
      return `"use client"

import { useState } from "react"
import { NumberField } from "${base}/controls/number-field"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/form-examples.module.css"

export function PrintBudget() {

  const [budget, setBudget] = useState(32000)
  return (
    <PreviewSurface>
      <div className={styles.form}>
        <strong>인쇄 예산</strong>
        <NumberField
          label="인쇄 예산"
          value={budget}
          onChange={setBudget}
          min={1000}
          max={500000}
          step={1000}
          unit="원"
          showStepper={false}
        />
        <p>1,000~500,000원 사이에서 1,000원 단위로 입력해요.</p>
        <output>
          인쇄 가능 수량{" "}
          <strong>{Math.floor(budget / 400).toLocaleString("ko-KR")}부</strong>
        </output>
      </div>
    </PreviewSurface>
  )
}`
    case "ParcelWeight":
      return `"use client"

import { useState } from "react"
import { NumberField } from "${base}/controls/number-field"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/form-examples.module.css"

export function ParcelWeight() {

  const [weight, setWeight] = useState(1.5)
  return (
    <PreviewSurface>
      <div className={styles.form}>
        <strong>택배 무게</strong>
        <NumberField
          label="택배 무게"
          value={weight}
          onChange={setWeight}
          min={0.5}
          max={5}
          step={0.5}
          unit="kg"
        />
        <p>0.5~5.0kg까지 0.5kg씩 조절해요.</p>
      </div>
    </PreviewSurface>
  )
}`
    default:
      throw new Error("예제 이름을 확인해 주세요.")
  }
}

function Demo({
  name,
  disabled,
  initial,
  submitOnly,
  children,
}: {
  name: string
  disabled?: boolean
  initial?: string
  submitOnly?: boolean
  children: React.ReactNode
}) {
  return (
    <Specimen source={exampleSource(name, { disabled, initial, submitOnly })}>
      {children}
    </Specimen>
  )
}

export function NotificationForm({ disabled = false }: { disabled?: boolean }) {
  const id = useId()
  return (
    <Fieldset
      legend="알림 받기"
      disabled={disabled}
      help={disabled ? "관리자만 알림 설정을 변경할 수 있어요." : undefined}
      className={styles.form}
    >
      {["새 댓글", "답글"].map((name, index) => (
        <label key={name} className={styles.choice} htmlFor={id + index}>
          <Checkbox
            id={id + index}
            defaultChecked={index === 0}
            disabled={disabled}
          />
          {name}
        </label>
      ))}
    </Fieldset>
  )
}

export function ArtworkForm() {
  const id = useId()
  const [title, setTitle] = useState("")
  const [year, setYear] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const invalidTitle = submitted && title.trim().length < 3
  const invalidYear = submitted && !/^\d{4}$/.test(year)
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
      <Fieldset
        legend="작품 등록"
        help="제목은 세 글자 이상, 제작 연도는 네 자리로 입력해 주세요."
      >
        <label htmlFor={id + "-title"}>작품 제목</label>
        <Input
          id={id + "-title"}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-required
          aria-invalid={invalidTitle}
          aria-describedby={invalidTitle ? id + "-title-error" : undefined}
        />
        {invalidTitle && (
          <p role="alert" id={id + "-title-error"}>
            제목을 세 글자 이상 입력해 주세요.
          </p>
        )}
        <label htmlFor={id + "-year"}>제작 연도</label>
        <Input
          id={id + "-year"}
          inputMode="numeric"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          aria-required
          aria-invalid={invalidYear}
          aria-describedby={invalidYear ? id + "-year-error" : undefined}
        />
        {invalidYear && (
          <p role="alert" id={id + "-year-error"}>
            제작 연도를 네 자리로 입력해 주세요.
          </p>
        )}
      </Fieldset>
      <Button size="sm" variant="weak" color="primary" type="submit">
        등록 내용 확인
      </Button>
      {submitted && !invalidTitle && !invalidYear && (
        <output>
          {title} · {year}년
        </output>
      )}
    </form>
  )
}

export function FieldsetPreview() {
  return <NotificationForm />
}

export function FieldsetExamples() {
  return (
    <>
      <section>
        <h2 id="example">입력 항목 묶기</h2>
        <p>‘알림 받기’ 아래에서 새 댓글과 답글 알림을 각각 선택해 보세요.</p>
        <Demo name="NotificationForm">
          <NotificationForm />
        </Demo>
      </section>
      <section>
        <h2 id="usage">도움말과 오류</h2>
        <p>
          빈칸으로 확인한 뒤 제목만 채워 보세요. 제목의 오류만 사라지고 제작
          연도의 오류는 남아요.
        </p>
        <Demo name="ArtworkForm">
          <ArtworkForm />
        </Demo>
      </section>
      <section>
        <h2 id="navigation">그룹 비활성화</h2>
        <p>
          알림 설정을 바꿀 수 없는 이유를 알려주고 기존 선택은 그대로 보여줘요.
        </p>
        <Demo name="NotificationForm" disabled>
          <NotificationForm disabled />
        </Demo>
      </section>
    </>
  )
}

const records = [
  ["밤의 강", "재즈"],
  ["해변에서", "포크"],
  ["새벽 산책", "재즈"],
  ["오후 연습", "클래식"],
  ["작은 정원", "포크"],
]

export function AlbumSearch({
  initial = "",
  submitOnly = false,
}: {
  initial?: string
  submitOnly?: boolean
}) {
  const [value, setValue] = useState(initial)
  const [query, setQuery] = useState(initial)
  const results = records.filter((record) =>
    record.join(" ").includes(query.trim())
  )
  return (
    <div className={styles.form}>
      <SearchField
        label="음반 검색"
        placeholder="제목 또는 장르"
        value={value}
        onChange={setValue}
        onSearch={setQuery}
        count={results.length}
        submitOnly={submitOnly}
      />
      {results.length ? (
        <ul className={styles.albums}>
          {results.map(([title, genre]) => (
            <li key={title}>
              <strong>{title}</strong>
              <span>{genre}</span>
            </li>
          ))}
        </ul>
      ) : (
        <SearchEmpty description="다른 제목이나 장르로 검색해 보세요." />
      )}
    </div>
  )
}

export function SearchFieldPreview() {
  return <AlbumSearch initial="재즈" />
}

export function SearchFieldExamples() {
  return (
    <>
      <section>
        <h2 id="example">입력하며 검색하기</h2>
        <p>
          ‘재즈’ 대신 ‘포크’를 입력해 보세요. 한글을 조합하는 동안에는 이전
          결과를 유지해요.
        </p>
        <Demo name="AlbumSearch" initial="재즈">
          <AlbumSearch initial="재즈" />
        </Demo>
      </section>
      <section>
        <h2 id="usage">검색어 지우기</h2>
        <p>
          검색어 오른쪽의 지우기 버튼을 누르면 전체 음반이 다시 보이고 입력 칸에
          커서가 돌아와요.
        </p>
        <Demo name="AlbumSearch" initial="클래식">
          <AlbumSearch initial="클래식" />
        </Demo>
      </section>
      <section>
        <h2 id="navigation">검색 결과가 없을 때</h2>
        <p>
          ‘포크’를 입력하고 Enter를 눌러 보세요. 이 예시에서는 Enter를 누를 때
          검색해요.
        </p>
        <Demo name="AlbumSearch" initial="힙합" submitOnly>
          <AlbumSearch initial="힙합" submitOnly />
        </Demo>
      </section>
    </>
  )
}

export function PrintQuantity({
  showDetails = true,
}: {
  showDetails?: boolean
}) {
  const [quantity, setQuantity] = useState(99)
  return (
    <div className={styles.form}>
      {showDetails && <strong>인쇄 수량</strong>}
      <NumberField
        label="인쇄 수량"
        value={quantity}
        onChange={setQuantity}
        min={1}
        max={1200}
        unit="부"
      />
      {showDetails && (
        <>
          <p>1~1,200부까지 한 부씩 조절해요.</p>
          <output>
            인쇄 비용{" "}
            <strong>{(quantity * 400).toLocaleString("ko-KR")}원</strong>
          </output>
        </>
      )}
    </div>
  )
}

export function PrintBudget() {
  const [budget, setBudget] = useState(32000)
  return (
    <div className={styles.form}>
      <strong>인쇄 예산</strong>
      <NumberField
        label="인쇄 예산"
        value={budget}
        onChange={setBudget}
        min={1000}
        max={500000}
        step={1000}
        unit="원"
        showStepper={false}
      />
      <p>1,000~500,000원 사이에서 1,000원 단위로 입력해요.</p>
      <output>
        인쇄 가능 수량{" "}
        <strong>{Math.floor(budget / 400).toLocaleString("ko-KR")}부</strong>
      </output>
    </div>
  )
}

export function ParcelWeight() {
  const [weight, setWeight] = useState(1.5)
  return (
    <div className={styles.form}>
      <strong>택배 무게</strong>
      <NumberField
        label="택배 무게"
        value={weight}
        onChange={setWeight}
        min={0.5}
        max={5}
        step={0.5}
        unit="kg"
      />
      <p>0.5~5.0kg까지 0.5kg씩 조절해요.</p>
    </div>
  )
}

export function NumberFieldPreview() {
  return <PrintQuantity showDetails={false} />
}

export function NumberFieldExamples() {
  return (
    <>
      <section>
        <h2 id="example">수량 조절</h2>
        <p>
          더하기 버튼을 눌러 99부에서 100부로 늘려 보세요. 1,200부에 도달하면 더
          늘릴 수 없어요.
        </p>
        <Demo name="PrintQuantity">
          <PrintQuantity />
        </Demo>
      </section>
      <section>
        <h2 id="usage">숫자 직접 입력</h2>
        <p>
          예산을 입력하고 Enter를 누르면 천 단위로 쉼표를 넣고 인쇄할 수 있는
          수량을 계산해요.
        </p>
        <Demo name="PrintBudget">
          <PrintBudget />
        </Demo>
      </section>
      <section>
        <h2 id="navigation">소수점 단위</h2>
        <p>
          무게를 0.5kg씩 바꿔 보세요. 1.2kg처럼 간격에 맞지 않는 값을 입력하면
          수정할 수 있도록 안내해요.
        </p>
        <Demo name="ParcelWeight">
          <ParcelWeight />
        </Demo>
      </section>
    </>
  )
}
