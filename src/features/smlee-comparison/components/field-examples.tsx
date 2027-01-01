"use client"

import { useId, useRef, useState, type ReactNode } from "react"
import { CircleX } from "lucide-react"

import {
  Button,
  Input,
  InputOTP,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "../controls"
import styles from "./field-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"

function source(name: string, controls: string, body: string) {
  const hooks = ["useId", "useState", "useRef"].filter(
    (hook) => hook === "useId" || body.includes(hook)
  )
  return `"use client"

import { ${hooks.join(", ")} } from "react"
${body.includes("CircleX") ? 'import { CircleX } from "lucide-react"\n' : ""}import { ${controls} } from "${path}/controls"
import { PreviewSurface } from "${path}/components/specimen"
import { Field } from "${path}/components/field-examples"
import styles from "${path}/components/field-examples.module.css"

export function ${name}() {
  const id = useId()
${body}
}`
}

export function Field({
  id,
  label,
  hint,
  hideHint,
  invalid,
  count,
  children,
}: {
  id: string
  label: string
  hint?: ReactNode
  hideHint?: boolean
  invalid?: boolean
  count?: string
  children: ReactNode
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && (
        <div
          id={id + "-help"}
          className={hideHint && !count ? "sr-only" : styles.hint}
          data-invalid={invalid}
        >
          <span
            role="status"
            className={hideHint && count ? "sr-only" : undefined}
          >
            {hint}
          </span>
          {count && <span className={styles.count}>{count}</span>}
        </div>
      )}
    </div>
  )
}

function SearchExample() {
  const id = useId()
  const [value, setValue] = useState("디자인")
  const input = useRef<HTMLInputElement>(null)
  const code = source(
    "SearchExample",
    "Input",
    `  const [value, setValue] = useState(${JSON.stringify(value)})
  const input = useRef<HTMLInputElement>(null)
  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="검색어" hint="제목이나 태그를 입력해 보세요.">
          <div className={styles.withClear}>
            <Input ref={input} id={id} aria-describedby={id + "-help"}
              placeholder="예) 디자인" value={value}
              onChange={(event) => setValue(event.target.value)} />
            {value && (
              <button className={styles.clear} aria-label="검색어 지우기" type="button"
                onClick={() => { setValue(""); input.current?.focus() }}>
                <CircleX size={18} aria-hidden />
              </button>
            )}
          </div>
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="검색어" hint="제목이나 태그를 입력해 보세요.">
          <div className={styles.withClear}>
            <Input
              ref={input}
              id={id}
              aria-describedby={id + "-help"}
              placeholder="예) 디자인"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            {value && (
              <button
                className={styles.clear}
                aria-label="검색어 지우기"
                type="button"
                onClick={() => {
                  setValue("")
                  input.current?.focus()
                }}
              >
                <CircleX size={18} aria-hidden />
              </button>
            )}
          </div>
        </Field>
      </div>
    </Specimen>
  )
}

function NicknameExample() {
  const id = useId()
  const [name, setName] = useState("")
  const [checked, setChecked] = useState(false)
  const length = Array.from(name.trim()).length
  const invalid = checked && (length < 2 || length > 12)
  const hint = invalid
    ? length < 2
      ? "닉네임을 두 글자 이상 입력해 주세요."
      : "닉네임을 열두 글자 이하로 줄여 주세요."
    : "앞뒤 공백을 제외하고 2~12자로 입력해요."
  const code = source(
    "NicknameExample",
    "Input",
    `  const [name, setName] = useState(${JSON.stringify(name)})
  const [checked, setChecked] = useState(${checked})
  const length = Array.from(name.trim()).length
  const invalid = checked && (length < 2 || length > 12)
  const hint = invalid
    ? length < 2
      ? "닉네임을 두 글자 이상 입력해 주세요."
      : "닉네임을 열두 글자 이하로 줄여 주세요."
    : "앞뒤 공백을 제외하고 2~12자로 입력해요."
  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="닉네임" hint={hint} invalid={invalid}>
          <Input id={id} aria-describedby={id + "-help"} aria-invalid={invalid}
            placeholder="예) 초록숲" value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setChecked(true)} />
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="닉네임" hint={hint} invalid={invalid}>
          <Input
            id={id}
            aria-describedby={id + "-help"}
            aria-invalid={invalid}
            placeholder="예) 초록숲"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setChecked(true)}
          />
        </Field>
      </div>
    </Specimen>
  )
}

function RestrictedFields({ multiline = false }: { multiline?: boolean }) {
  const id = useId()
  const Control = multiline ? Textarea : Input
  const type = multiline ? "Textarea" : "Input"
  const value = multiline
    ? "다음 모임은 토요일 오전 10시에 시작해요."
    : "SMLEE-0427"
  const label = multiline ? "모임 안내" : "예약 번호"
  const hint = multiline
    ? "모임에 참여하면 메모를 남길 수 있어요."
    : "예약이 확정되면 좌석 번호를 볼 수 있어요."
  const next = multiline ? "참여 메모" : "좌석 번호"
  const rows = multiline ? { rows: 2 } : {}
  const code = source(
    "RestrictedFields",
    type,
    `  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="${label}" hint="읽기 전용 · 내용을 복사할 수 있어요.">
          <${type} id={id} aria-describedby={id + "-help"}
            value="${value}" readOnly${multiline ? " rows={2}" : ""} />
        </Field>
        <Field id={id + "-next"} label="${next}" hint="${hint}">
          <${type} id={id + "-next"} aria-describedby={id + "-next-help"}
            disabled${multiline ? " rows={2}" : ""} />
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field
          id={id}
          label={label}
          hint="읽기 전용 · 내용을 복사할 수 있어요."
        >
          <Control
            id={id}
            aria-describedby={id + "-help"}
            value={value}
            readOnly
            {...rows}
          />
        </Field>
        <Field id={id + "-next"} label={next} hint={hint}>
          <Control
            id={id + "-next"}
            aria-describedby={id + "-next-help"}
            disabled
            {...rows}
          />
        </Field>
      </div>
    </Specimen>
  )
}

export function InputExamples() {
  return (
    <>
      <section>
        <h2 id="example">한 줄 입력</h2>
        <p>
          검색어를 바꿔 보세요. 지우기 버튼을 누르면 바로 새 검색어를 입력할 수
          있어요.
        </p>
        <SearchExample />
      </section>
      <section>
        <h2 id="usage">입력값 확인</h2>
        <p>
          한 글자만 입력하고 다른 곳을 눌러 보세요. 닉네임을 고치면 안내가 바로
          바뀌어요.
        </p>
        <NicknameExample />
      </section>
      <section>
        <h2 id="disabled">읽기 전용과 비활성</h2>
        <p>
          읽기 전용인 예약 번호는 선택해 복사할 수 있어요. 비활성인 좌석 번호는
          Tab으로 건너뛰어요.
        </p>
        <RestrictedFields />
      </section>
    </>
  )
}

function TextExample({ limited = false }: { limited?: boolean }) {
  const id = useId()
  const [value, setValue] = useState(limited ? "동네 산책을 좋아해요." : "")
  const limit = 40
  const count = Array.from(value).length
  const invalid = limited && count > limit
  const hint = limited
    ? invalid
      ? `${count - limit}자 줄여 주세요.`
      : `${limit - count}자 더 쓸 수 있어요.`
    : "놓을 장소와 연락 방법을 한 줄씩 적어 보세요."
  const label = limited ? "한 줄 소개" : "배송 요청 사항"
  const placeholder = limited
    ? "나를 소개해 주세요."
    : "예) 문 앞에 놓아 주세요."
  const code = source(
    "TextExample",
    "Textarea",
    `  const [value, setValue] = useState(${JSON.stringify(value)})
${
  limited
    ? `  const limit = ${limit}
  const count = Array.from(value).length
  const invalid = count > limit
  const hint = invalid
    ? (count - limit) + "자 줄여 주세요."
    : (limit - count) + "자 더 쓸 수 있어요."
`
    : ""
}  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="${label}"${limited ? ' hint={hint} hideHint={!invalid} invalid={invalid} count={count + " / " + limit}' : ` hint="${hint}"`}>
          <Textarea id={id} rows={3} aria-describedby={id + "-help"}${limited ? " aria-invalid={invalid}" : ""}
            placeholder="${placeholder}" value={value}
            onChange={(event) => setValue(event.target.value)} />
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field
          id={id}
          label={label}
          hint={hint}
          hideHint={limited && !invalid}
          invalid={invalid}
          count={limited ? count + " / " + limit : undefined}
        >
          <Textarea
            id={id}
            rows={3}
            aria-describedby={id + "-help"}
            aria-invalid={invalid}
            placeholder={placeholder}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </Field>
      </div>
    </Specimen>
  )
}

export function TextareaExamples() {
  return (
    <>
      <section>
        <h2 id="example">여러 줄 입력</h2>
        <p>배송 요청 사항을 입력하고 Enter를 눌러 줄을 바꿔 보세요.</p>
        <TextExample />
      </section>
      <section>
        <h2 id="usage">글자 수 제한</h2>
        <p>
          소개 글은 40자까지 쓸 수 있어요. 긴 글을 붙여 넣어도 내용은 그대로
          두고 줄일 글자 수를 알려줘요.
        </p>
        <TextExample limited />
      </section>
      <section>
        <h2 id="disabled">읽기 전용과 비활성</h2>
        <p>
          모임 안내는 내용을 선택해 복사할 수 있어요. 참여 메모는 모임에
          참여하기 전까지 비활성으로 표시해요.
        </p>
        <RestrictedFields multiline />
      </section>
    </>
  )
}

const selectControls =
  "Select, SelectTrigger, SelectValue, SelectContent, SelectItem"
const times = ["오전 10시", "오전 11시", "오후 1시"]

function TimeExample({ unavailable = false }: { unavailable?: boolean }) {
  const id = useId()
  const [time, setTime] = useState("")
  const code = source(
    "TimeExample",
    selectControls,
    `  const [time, setTime] = useState(${JSON.stringify(time)})
  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="방문 시간">
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger id={id}>
              <SelectValue placeholder="시간을 선택해 주세요." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="오전 10시">오전 10시</SelectItem>
              <SelectItem value="오전 11시"${unavailable ? " disabled" : ""}>오전 11시${unavailable ? " · 마감" : ""}</SelectItem>
              <SelectItem value="오후 1시">오후 1시</SelectItem>
            </SelectContent>
          </Select>
        </Field>
${
  unavailable
    ? `        <Field id={id + "-staff"} label="담당자" hint="담당자는 예약 후 자동으로 배정돼요.">
          <Select disabled>
            <SelectTrigger id={id + "-staff"} aria-describedby={id + "-staff-help"}>
              <SelectValue placeholder="자동 배정" />
            </SelectTrigger>
          </Select>
        </Field>
`
    : ""
}      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="방문 시간">
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger id={id}>
              <SelectValue placeholder="시간을 선택해 주세요." />
            </SelectTrigger>
            <SelectContent>
              {times.map((item, index) => (
                <SelectItem
                  key={item}
                  value={item}
                  disabled={unavailable && index === 1}
                >
                  {item}
                  {unavailable && index === 1 ? " · 마감" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        {unavailable && (
          <Field
            id={id + "-staff"}
            label="담당자"
            hint="담당자는 예약 후 자동으로 배정돼요."
          >
            <Select disabled>
              <SelectTrigger
                id={id + "-staff"}
                aria-describedby={id + "-staff-help"}
              >
                <SelectValue placeholder="자동 배정" />
              </SelectTrigger>
            </Select>
          </Field>
        )}
      </div>
    </Specimen>
  )
}

const districts = {
  서울: ["마포구", "성동구", "종로구"],
  부산: ["동래구", "수영구", "해운대구"],
}

function LocationExample() {
  const id = useId()
  const [city, setCity] = useState("")
  const [district, setDistrict] = useState("")
  const choices = districts[city as keyof typeof districts] ?? []
  const code = source(
    "LocationExample",
    selectControls,
    `  const districts: Record<string, string[]> = ${JSON.stringify(districts)}
  const [city, setCity] = useState(${JSON.stringify(city)})
  const [district, setDistrict] = useState(${JSON.stringify(district)})
  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="도시">
          <Select value={city} onValueChange={(next) => {
            setCity(next)
            setDistrict("")
          }}>
            <SelectTrigger id={id}>
              <SelectValue placeholder="도시를 선택해 주세요." />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(districts).map((name) => (
                <SelectItem key={name} value={name}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id={id + "-district"} label="구">
          <Select value={district} onValueChange={setDistrict} disabled={!city}>
            <SelectTrigger id={id + "-district"}>
              <SelectValue placeholder={city ? "구를 선택해 주세요." : "도시를 먼저 선택해 주세요."} />
            </SelectTrigger>
            <SelectContent>
              {(districts[city] ?? []).map((name) => (
                <SelectItem key={name} value={name}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="도시">
          <Select
            value={city}
            onValueChange={(next) => {
              setCity(next)
              setDistrict("")
            }}
          >
            <SelectTrigger id={id}>
              <SelectValue placeholder="도시를 선택해 주세요." />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(districts).map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id={id + "-district"} label="구">
          <Select value={district} onValueChange={setDistrict} disabled={!city}>
            <SelectTrigger id={id + "-district"}>
              <SelectValue
                placeholder={
                  city ? "구를 선택해 주세요." : "도시를 먼저 선택해 주세요."
                }
              />
            </SelectTrigger>
            <SelectContent>
              {choices.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
    </Specimen>
  )
}

export function SelectExamples() {
  return (
    <>
      <section>
        <h2 id="example">목록에서 선택</h2>
        <p>
          방문 시간을 하나 고르면 선택한 시간이 입력칸에 표시돼요. 다시 열어
          다른 시간으로 바꿀 수 있어요.
        </p>
        <TimeExample />
      </section>
      <section>
        <h2 id="usage">선택에 따른 변화</h2>
        <p>
          도시를 먼저 고르면 해당 지역의 구가 나타나요. 도시를 바꾸면 이전에
          고른 구는 초기화돼요.
        </p>
        <LocationExample />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <p>
          예약이 마감된 시간은 목록에 남겨 두고 선택을 막아요. 담당자가 자동으로
          배정되면 입력칸 전체를 비활성화해요.
        </p>
        <TimeExample unavailable />
      </section>
    </>
  )
}

function CodeExample({ short = false }: { short?: boolean }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState("")
  const length = short ? 4 : 6
  const sample = short ? "0427" : "123456"
  const complete = value.length === length
  const invalid = short && complete && value !== sample
  const hint = invalid
    ? "예시 번호와 달라요. 숫자를 다시 확인해 주세요."
    : complete
      ? short
        ? "예시 번호와 일치해요."
        : "여섯 자리를 모두 입력했어요."
      : `숫자 ${length - value.length}자리를 더 입력해 주세요.`
  const code = source(
    "CodeExample",
    "Button, InputOTP",
    `  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(${JSON.stringify(value)})
  const sample = "${sample}"
  const complete = value.length === ${length}
${
  short
    ? `  const invalid = complete && value !== sample
  const hint = invalid
    ? "예시 번호와 달라요. 숫자를 다시 확인해 주세요."
    : complete
      ? "예시 번호와 일치해요."
      : "숫자 " + (4 - value.length) + "자리를 더 입력해 주세요."
`
    : `  const hint = complete
    ? "여섯 자리를 모두 입력했어요."
    : "숫자 " + (6 - value.length) + "자리를 더 입력해 주세요."
`
}  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="인증번호" hint={hint}${short ? " hideHint={!complete} invalid={invalid}" : " hideHint"}>
          <InputOTP ref={input} id={id} maxLength={${length}} autoComplete="off"
            aria-describedby={id + "-help"}${short ? " aria-invalid={invalid}" : ""}
            value={value} onChange={setValue} />
        </Field>
        <div className={styles.actions}>
          <span>예시 번호 <strong className={styles.sample}>{sample}</strong></span>
          <Button variant="weak" size="sm" direction="1" type="button" disabled={!value} onClick={() => {
            setValue("")
            input.current?.focus()
          }}>다시 입력</Button>
        </div>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field
          id={id}
          label="인증번호"
          hint={hint}
          hideHint={!short || !complete}
          invalid={invalid}
        >
          <InputOTP
            ref={input}
            id={id}
            maxLength={length}
            autoComplete="off"
            aria-describedby={id + "-help"}
            aria-invalid={invalid}
            value={value}
            onChange={setValue}
          />
        </Field>
        <div className={styles.actions}>
          <span>
            예시 번호 <strong className={styles.sample}>{sample}</strong>
          </span>
          <Button
            variant="weak"
            size="sm"
            direction="1"
            type="button"
            disabled={!value}
            onClick={() => {
              setValue("")
              input.current?.focus()
            }}
          >
            다시 입력
          </Button>
        </div>
      </div>
    </Specimen>
  )
}

function ExpiredCode() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [expired, setExpired] = useState(true)
  const [value, setValue] = useState("")
  const hint = expired
    ? "입력 시간이 지났어요."
    : "예시 번호 123456을 입력해 보세요."
  const code = source(
    "ExpiredCode",
    "Button, InputOTP",
    `  const input = useRef<HTMLInputElement>(null)
  const [expired, setExpired] = useState(${expired})
  const [value, setValue] = useState(${JSON.stringify(value)})
  const hint = expired ? "입력 시간이 지났어요." : "예시 번호 123456을 입력해 보세요."
  return (
    <PreviewSurface>
      <div className={styles.fields}>
        <Field id={id} label="인증번호" hint={hint}>
          <InputOTP ref={input} id={id} maxLength={6} autoComplete="off"
            aria-describedby={id + "-help"} disabled={expired}
            value={value} onChange={setValue} />
        </Field>
        <div className={styles.actions}>
          <Button variant="weak" size="sm" direction="1" type="button" onClick={() => {
            setExpired(!expired)
            setValue("")
            if (expired) requestAnimationFrame(() => input.current?.focus())
          }}>
            {expired ? "새 예시 시작" : "입력 종료"}
          </Button>
        </div>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.fields}>
        <Field id={id} label="인증번호" hint={hint}>
          <InputOTP
            ref={input}
            id={id}
            maxLength={6}
            autoComplete="off"
            aria-describedby={id + "-help"}
            disabled={expired}
            value={value}
            onChange={setValue}
          />
        </Field>
        <div className={styles.actions}>
          <Button
            variant="weak"
            size="sm"
            direction="1"
            type="button"
            onClick={() => {
              setExpired(!expired)
              setValue("")
              if (expired) requestAnimationFrame(() => input.current?.focus())
            }}
          >
            {expired ? "새 예시 시작" : "입력 종료"}
          </Button>
        </div>
      </div>
    </Specimen>
  )
}

export function OTPExamples() {
  return (
    <>
      <section>
        <h2 id="example">인증번호 입력</h2>
        <p>
          아래 예시 번호를 한 자리씩 입력하거나 한 번에 붙여 넣어 보세요. 실제
          인증번호는 입력하지 마세요.
        </p>
        <CodeExample />
      </section>
      <section>
        <h2 id="usage">자리 수와 오류</h2>
        <p>
          네 자리를 모두 입력하면 예시 번호와 비교해요. 잘못 입력한 자리를
          고치면 결과가 바로 바뀌어요.
        </p>
        <CodeExample short />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <p>
          입력 시간이 지나면 인증번호를 입력할 수 없어요. 새 예시를 시작하면 빈
          입력칸이 다시 열려요.
        </p>
        <ExpiredCode />
      </section>
    </>
  )
}
