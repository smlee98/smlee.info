"use client"

import { useId, useState } from "react"

import { Checkbox, RadioGroup, RadioGroupItem, Switch } from "../controls"
import { Segment } from "../segment/toggle-group"
import styles from "./choice-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"

function source(name: string, imports: string, body: string) {
  return `"use client"

import { ${body.includes("useId()") ? "useId, " : ""}useState } from "react"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/choice-examples.module.css"
${imports}

export function ${name}() {
${body}
}`
}

const checkLists = {
  topics: {
    title: "관심 분야",
    labels: ["디자인", "프론트엔드", "접근성"],
    initial: ["디자인", "접근성"],
  },
  notifications: {
    title: "알림 채널",
    labels: ["앱 알림", "이메일", "문자"],
    initial: ["앱 알림"],
  },
  backup: {
    title: "백업 항목",
    labels: ["원본 사진", "촬영 정보", "위치 정보"],
    initial: ["원본 사진", "촬영 정보"],
  },
}

function CheckList({ kind }: { kind: keyof typeof checkLists }) {
  const id = useId()
  const { title, labels, initial } = checkLists[kind]
  const [selected, setSelected] = useState(initial)
  const all = selected.length === labels.length
  const mixed = selected.length > 0 && !all
  const master = kind === "notifications"
  const fixed = kind === "backup"
  const code = source(
    "CheckList",
    `import { Checkbox } from "${path}/controls"`,
    `  const id = useId()
  const labels = ${JSON.stringify(labels)}
  const [selected, setSelected] = useState<string[]>(${JSON.stringify(selected)})
${
  master
    ? `  const all = selected.length === labels.length
  const mixed = selected.length > 0 && !all
`
    : ""
}
  return (
    <PreviewSurface>
      <div className={styles.choices} role="group" aria-label="${title}">
${
  master
    ? `        <div className={styles.selectAll}>
          <div className={styles.option}>
            <Checkbox
              id={id + "-all"}
              checked={mixed ? "indeterminate" : all}
              onCheckedChange={(next) => setSelected(next === true ? labels : [])}
            />
            <label htmlFor={id + "-all"}>전체 선택</label>
          </div>
        </div>
`
    : ""
}        {labels.map((label, index) => (
          <div className={styles.option} key={label}>
            <Checkbox
              id={id + index}
              checked={selected.includes(label)}${fixed ? "\n              disabled={index === 0}" : ""}
              onCheckedChange={(next) => setSelected((current) =>
                next === true ? [...current, label] : current.filter((v) => v !== label)
              )}
            />
            <label htmlFor={id + index}>{label}</label>
          </div>
        ))}
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.choices} role="group" aria-label={title}>
        {master && (
          <div className={styles.selectAll}>
            <div className={styles.option}>
              <Checkbox
                id={id + "-all"}
                checked={mixed ? "indeterminate" : all}
                onCheckedChange={(next) =>
                  setSelected(next === true ? labels : [])
                }
              />
              <label htmlFor={id + "-all"}>전체 선택</label>
            </div>
          </div>
        )}
        {labels.map((label, index) => (
          <div className={styles.option} key={label}>
            <Checkbox
              id={id + index}
              checked={selected.includes(label)}
              disabled={fixed && index === 0}
              onCheckedChange={(next) =>
                setSelected((current) =>
                  next === true
                    ? [...current, label]
                    : current.filter((value) => value !== label)
                )
              }
            />
            <label htmlFor={id + index}>{label}</label>
          </div>
        ))}
      </div>
    </Specimen>
  )
}

export function CheckboxExamples() {
  return (
    <>
      <section>
        <h2 id="example">여러 항목 선택</h2>
        <p>항목 이름을 눌러도 선택이 바뀌어요.</p>
        <CheckList kind="topics" />
      </section>
      <section>
        <h2 id="usage">전체 선택과 일부 선택</h2>
        <p>
          일부만 선택하면 ‘전체 선택’에 가로선이 나타나요. 이때 누르면 모두
          선택하고, 다시 누르면 모두 해제해요.
        </p>
        <CheckList kind="notifications" />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <p>원본 사진은 항상 백업해요.</p>
        <CheckList kind="backup" />
      </section>
    </>
  )
}

type Option = { label: string; description?: string; disabled?: boolean }

function RadioList({ title, options }: { title: string; options: Option[] }) {
  const id = useId()
  const [value, setValue] = useState(options[0].label)
  const details = options.some((item) => item.description)
  const code = source(
    "RadioList",
    `import { RadioGroup, RadioGroupItem } from "${path}/controls"`,
    `  const id = useId()
  const options = [
    ${options.map((item) => JSON.stringify(item)).join(",\n    ")}
  ]
  const [value, setValue] = useState("${value}")

  return (
    <PreviewSurface>
      <RadioGroup className={styles.choices} aria-label="${title}"
        value={value} onValueChange={setValue}>
        {options.map((item, index) => (
          <div className={styles.option} key={item.label}>
            <RadioGroupItem id={id + index} value={item.label}${
              details
                ? `
              aria-labelledby={id + index + "-name"}
              aria-describedby={item.description ? id + index + "-help" : undefined}`
                : ""
            }${options.some((item) => item.disabled) ? "\n              disabled={item.disabled}" : ""} />
            <label htmlFor={id + index}>
${
  details
    ? `              <span>
                <span id={id + index + "-name"}>{item.label}</span>
                {item.description && <small id={id + index + "-help"}>{item.description}</small>}
              </span>`
    : "              {item.label}"
}
            </label>
          </div>
        ))}
      </RadioGroup>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <RadioGroup
        className={styles.choices}
        aria-label={title}
        value={value}
        onValueChange={setValue}
      >
        {options.map(({ label, description, disabled }, index) => (
          <div className={styles.option} key={label}>
            <RadioGroupItem
              id={id + index}
              value={label}
              disabled={disabled}
              aria-labelledby={id + index + "-name"}
              aria-describedby={description ? id + index + "-help" : undefined}
            />
            <label htmlFor={id + index}>
              <span>
                <span id={id + index + "-name"}>{label}</span>
                {description && (
                  <small id={id + index + "-help"}>{description}</small>
                )}
              </span>
            </label>
          </div>
        ))}
      </RadioGroup>
    </Specimen>
  )
}

export function RadioExamples() {
  return (
    <>
      <section>
        <h2 id="example">하나만 선택</h2>
        <RadioList
          title="배송지"
          options={[{ label: "집" }, { label: "회사" }, { label: "기숙사" }]}
        />
      </section>
      <section>
        <h2 id="usage">설명 추가하기</h2>
        <p>선택에 따라 달라지는 배송 기간과 비용을 이름 아래에 적어요.</p>
        <RadioList
          title="배송 방법"
          options={[
            {
              label: "일반 배송",
              description: "2~3일 이내 도착 · 무료",
            },
            {
              label: "빠른 배송",
              description: "내일 도착 · 3,000원",
            },
          ]}
        />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <RadioList
          title="방문 시간"
          options={[
            { label: "오전 10시" },
            {
              label: "오전 11시",
              description: "예약이 마감됐어요.",
              disabled: true,
            },
            { label: "오후 1시" },
          ]}
        />
      </section>
    </>
  )
}

const segmentImport = `import { Segment } from "${path}/segment/toggle-group"`

const books = [
  ["어린 왕자", "읽는 중"],
  ["작별하지 않는다", "완독"],
  ["여행의 이유", "읽는 중"],
]

function ReadingList() {
  const [filter, setFilter] = useState("전체")
  const options = ["전체", "읽는 중", "완독"]
  const visible = books.filter(
    ([, status]) => filter === "전체" || filter === status
  )
  const code = source(
    "ReadingList",
    segmentImport,
    `  const [filter, setFilter] = useState("${filter}")
  const books = ${JSON.stringify(books)}
  const visible = books.filter(([, status]) => filter === "전체" || filter === status)

  return (
    <PreviewSurface>
      <div className={styles.choices}>
        <div className={styles.segment}>
          <Segment label="독서 상태" options={["전체", "읽는 중", "완독"]}
            value={filter} onChange={setFilter} />
        </div>
        <ul className={styles.results} aria-live="polite">
          {visible.map(([title, status]) => (
            <li key={title}><span>{title}</span>{filter === "전체" && <span>{status}</span>}</li>
          ))}
        </ul>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.choices}>
        <div className={styles.segment}>
          <Segment
            label="독서 상태"
            options={options}
            value={filter}
            onChange={setFilter}
          />
        </div>
        <ul className={styles.results} aria-live="polite">
          {visible.map(([title, status]) => (
            <li key={title}>
              <span>{title}</span>
              {filter === "전체" && <span>{status}</span>}
            </li>
          ))}
        </ul>
      </div>
    </Specimen>
  )
}

function ReadingTime() {
  const [period, setPeriod] = useState("이번 주")
  const time = period === "이번 주" ? "2시간 30분" : "8시간 15분"
  const code = source(
    "ReadingTime",
    segmentImport,
    `  const [period, setPeriod] = useState("${period}")
  const time = period === "이번 주" ? "2시간 30분" : "8시간 15분"

  return (
    <PreviewSurface>
      <div className={styles.choices}>
        <div className={styles.segment}>
          <Segment label="집계 기간" options={["이번 주", "이번 달"]}
            value={period} onChange={setPeriod} />
        </div>
        <output className={styles.summary}>
          <span>독서 시간</span><strong>{time}</strong>
        </output>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.choices}>
        <div className={styles.segment}>
          <Segment
            label="집계 기간"
            options={["이번 주", "이번 달"]}
            value={period}
            onChange={setPeriod}
          />
        </div>
        <output className={styles.summary}>
          <span>독서 시간</span>
          <strong>{time}</strong>
        </output>
      </div>
    </Specimen>
  )
}

function PictureSize() {
  const id = useId()
  const [original, setOriginal] = useState(true)
  const [ratio, setRatio] = useState("1:1")
  const code = source(
    "PictureSize",
    `${segmentImport}
import { Switch } from "${path}/controls"`,
    `  const id = useId()
  const [original, setOriginal] = useState(${original})
  const [ratio, setRatio] = useState("${ratio}")

  return (
    <PreviewSurface>
      <div className={styles.choices}>
        <div className={styles.automatic}>
          <label htmlFor={id}>원본 비율 유지</label>
          <Switch id={id} direction="1" sample checked={original} onCheckedChange={setOriginal} />
        </div>
        <div className={styles.segment}>
          <Segment label="사진 비율" options={["1:1", "4:3", "16:9"]}
            value={ratio} onChange={setRatio} disabled={original} />
        </div>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.choices}>
        <div className={styles.automatic}>
          <label htmlFor={id}>원본 비율 유지</label>
          <Switch
            id={id}
            direction="1"
            sample
            checked={original}
            onCheckedChange={setOriginal}
          />
        </div>
        <div className={styles.segment}>
          <Segment
            label="사진 비율"
            options={["1:1", "4:3", "16:9"]}
            value={ratio}
            onChange={setRatio}
            disabled={original}
          />
        </div>
      </div>
    </Specimen>
  )
}

export function SegmentExamples() {
  return (
    <>
      <section>
        <h2 id="example">보기 전환</h2>
        <p>선택 표시를 끌어서도 목록을 바꿀 수 있어요.</p>
        <ReadingList />
      </section>
      <section>
        <h2 id="usage">선택지 구성</h2>
        <p>선택지는 같은 기준으로 비교할 수 있게 짧게 적어요.</p>
        <ReadingTime />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <p>사진 비율을 바꾸려면 ‘원본 비율 유지’를 꺼 주세요.</p>
        <PictureSize />
      </section>
    </>
  )
}
