"use client"

import { useId, useState, type ReactNode } from "react"
import { ArrowLeft, Check, House, Save, type LucideIcon } from "lucide-react"

import { Slider, Switch } from "../controls"
import { NumberValue } from "../controls/number-value"
import { useAppearance } from "./article-tools"
import common from "./article.module.css"
import styles from "./visual.module.css"

function Rules({ rows }: { rows: [string, string][] }) {
  return (
    <dl className={common.rules}>
      {rows.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Options<T extends string>({
  label,
  values,
  selected,
  onSelect,
}: {
  label: string
  values: readonly T[]
  selected: T
  onSelect: (next: T) => void
}) {
  return (
    <div className={common.options} role="group" aria-label={label}>
      {values.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={selected === value}
          onClick={() => onSelect(value)}
        >
          {value}
        </button>
      ))}
    </div>
  )
}

function Demo({ children }: { children: ReactNode }) {
  const { contrast, style } = useAppearance()
  return (
    <div className={common.demo} style={style} data-contrast={contrast}>
      <div data-direction="1" data-reduced="false">
        {children}
      </div>
    </div>
  )
}

const typeRows = [
  ["화면 제목", 18, 26, 650],
  ["소제목", 16, 24, 600],
  ["항목 이름", 16, 24, 500],
  ["보조 설명", 14, 20, 450],
] as const

export function TypographyArticle() {
  const { contrast, style } = useAppearance()
  const [scale, setScale] = useState(100)
  const [text, setText] = useState("알림 설정")
  const id = useId()
  return (
    <div
      className={common.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">글자 크기 비교</h2>
        <p>
          Wanted Sans로 같은 문구를 써도 크기와 굵기에 따라 읽는 순서가
          달라져요.
        </p>
        <div className={styles.field}>
          <label htmlFor={id}>예시 문구</label>
          <textarea
            id={id}
            rows={1}
            value={text}
            maxLength={80}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className={styles.control} data-direction="1" data-reduced="false">
          <span id={id + "scale"}>글자 확대</span>
          <Slider
            sample
            direction="1"
            aria-labelledby={id + "scale"}
            aria-valuetext={scale + "%"}
            min={100}
            max={200}
            step={10}
            value={[scale]}
            onValueChange={([n]) => setScale(n)}
          />
          <output>{scale}%</output>
        </div>
        <Demo>
          <dl className={styles.type}>
            {typeRows.map(([role, size, line, weight]) => (
              <div key={role}>
                <dt>{role}</dt>
                <dd
                  style={{
                    fontSize: (size * scale) / 1600 + "rem",
                    lineHeight: line / size,
                    fontWeight: weight,
                    letterSpacing: role === "화면 제목" ? "-0.4px" : "-0.3px",
                  }}
                >
                  {text || "알림 설정"}
                </dd>
              </div>
            ))}
          </dl>
        </Demo>
      </section>
      <section>
        <h2 id="rules">글자 위계</h2>
        <p>
          기본 글자 크기가 16px일 때의 기준이에요. 표는 글자 크기, 줄 높이, 굵기
          순서로 읽어요.
        </p>
        <Rules
          rows={[
            ...typeRows.map(([role, size, line, weight]): [string, string] => [
              role,
              size + " / " + line + "px · " + weight,
            ]),
          ]}
        />
        <p>
          제목의 자간은 −0.4px, 나머지는 −0.3px로 맞춰요. 수량은 오른쪽에 맞추고
          단위와 소수 자릿수를 통일해요.
        </p>
        <Demo>
          <dl className={styles.quantities}>
            {(
              [
                ["사과", 2],
                ["배", 1.5],
                ["귤", 12.5],
              ] as const
            ).map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <NumberValue
                    value={value}
                    unit="kg"
                    digits={1}
                    size="inline"
                  />
                </dd>
              </div>
            ))}
          </dl>
        </Demo>
      </section>
      <section>
        <h2 id="check">긴 문장과 확대</h2>
        <p>
          글자를 200%로 키워도 문장이 잘리지 않도록 줄 수에 맞춰 높이를 늘려요.
          한글은 어절 단위로 줄을 바꾸고, 한 어절이 화면보다 길면 중간에서
          나눠요.
        </p>
      </section>
    </div>
  )
}

const icons: {
  name: string
  icon: LucideIcon
  size: number
  stroke: number
}[] = [
  { name: "돌아가기", icon: ArrowLeft, size: 16, stroke: 2 },
  { name: "저장 완료", icon: Check, size: 20, stroke: 2 },
  { name: "홈", icon: House, size: 24, stroke: 2.35 },
]

export function IconsArticle() {
  const [show, setShow] = useState(false)
  return (
    <div className={common.article}>
      <section>
        <h2 id="example">아이콘 살펴보기</h2>
        <p>작은 아이콘 버튼은 36px로 보여도 44×44px까지 누를 수 있어요.</p>
        <Options
          label="아이콘 표시"
          values={["아이콘만", "조작 영역 보기"]}
          selected={show ? "조작 영역 보기" : "아이콘만"}
          onSelect={(value) => setShow(value === "조작 영역 보기")}
        />
        <Demo>
          <div className={styles.icons} data-grid={show}>
            {icons.map(({ name, icon: Icon, size, stroke }) => (
              <figure key={name}>
                <span>
                  <Icon aria-hidden size={size} strokeWidth={stroke} />
                </span>
                <figcaption>
                  {name}
                  <small>{size}px</small>
                </figcaption>
              </figure>
            ))}
          </div>
          {show && (
            <div className={styles.target}>
              <span aria-hidden>
                <span>
                  <Save size={16} />
                </span>
              </span>
              <p>16px 아이콘을 36px 버튼에 넣고, 사방에 4px씩 더 확보해요.</p>
            </div>
          )}
        </Demo>
      </section>
      <section>
        <h2 id="rules">크기와 선 굵기</h2>
        <Rules
          rows={[
            ["작은 버튼", "16px · 선 굵기 2"],
            ["중간 버튼", "18px · 선 굵기 2"],
            ["큰 버튼", "20px · 선 굵기 2"],
            ["하단 탭", "24px · 선 굵기 2.35"],
          ]}
        />
      </section>
      <section>
        <h2 id="check">이름과 조작 영역</h2>
        <p>
          아이콘만 보일 때는 ‘돌아가기’처럼 행동을 이름으로 알려요. 글자와
          아이콘을 함께 쓰면 보조 기술에는 글자만 읽어 줘요.
        </p>
      </section>
    </div>
  )
}

export function SpacingArticle() {
  const [narrow, setNarrow] = useState(false)
  return (
    <div className={common.article}>
      <section>
        <h2 id="example">간격 비교</h2>
        <p>버튼 사이 간격은 가로 12px, 세로 8px이에요.</p>
        <Options
          label="버튼 배치"
          values={["가로 배치", "세로 배치"]}
          selected={narrow ? "세로 배치" : "가로 배치"}
          onSelect={(v) => setNarrow(v === "세로 배치")}
        />
        <Demo>
          <div className={styles.spacing} data-stacked={narrow}>
            <span>저장</span>
            <span className={styles.measure}>
              <span>{narrow ? "8px" : "12px"}</span>
            </span>
            <span>취소</span>
          </div>
        </Demo>
      </section>
      <section>
        <h2 id="rules">간격 정하기</h2>
        <Rules
          rows={[
            ["아이콘과 글자", "8px 간격으로 한 덩어리처럼 보여요."],
            ["모달 제목과 설명", "8px 간격으로 내용을 이어 읽게 해요."],
            ["설명과 버튼", "24px를 띄워 본문과 다음 행동을 구분해요."],
            [
              "항목 이름과 조작부",
              "긴 이름도 조작부와 겹치지 않도록 12px 이상 띄워요.",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="check">좁은 화면</h2>
        <p>
          버튼을 놓을 공간이 359px 이하이면 세로로 쌓아 긴 문구가 잘리지 않게
          해요.
        </p>
      </section>
    </div>
  )
}

export function LayoutArticle() {
  const { contrast, style } = useAppearance()
  const [width, setWidth] = useState(320)
  const [long, setLong] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const id = useId()
  return (
    <div
      className={common.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">화면 너비 바꾸기</h2>
        <p>항목 이름이 길어져도 조작부는 같은 위치에 맞춰요.</p>
        <div className={styles.control} data-direction="1" data-reduced="false">
          <span>최대 너비</span>
          <Slider
            sample
            direction="1"
            aria-label="알림 설정 최대 너비"
            aria-valuetext={width + "px"}
            min={200}
            max={320}
            step={10}
            value={[width]}
            onValueChange={([next]) => setWidth(next)}
          />
          <output>{width}px</output>
        </div>
        <Options
          label="항목 이름 길이"
          values={["짧은 이름", "긴 이름"]}
          selected={long ? "긴 이름" : "짧은 이름"}
          onSelect={(name) => setLong(name === "긴 이름")}
        />
        <Demo>
          <div className={styles.layout} style={{ width }}>
            <div className={styles.setting}>
              <label htmlFor={id}>
                {long ? "마감 하루 전부터 매일 알림 받기" : "마감 알림"}
              </label>
              <Switch
                id={id}
                sample
                direction="1"
                checked={enabled}
                onCheckedChange={setEnabled}
              />
            </div>
            <div className={styles.setting}>
              <label htmlFor={id + "comment"}>댓글 알림</label>
              <Switch id={id + "comment"} sample direction="1" defaultChecked />
            </div>
          </div>
        </Demo>
      </section>
      <section>
        <h2 id="rules">정렬과 배치</h2>
        <Rules
          rows={[
            ["가로 정렬", "이름은 왼쪽, 조작부는 오른쪽에 맞춰요."],
            ["세로 정렬", "한 줄이나 여러 줄 모두 행의 가운데에 맞춰요."],
          ]}
        />
      </section>
      <section>
        <h2 id="check">긴 항목 이름</h2>
        <p>
          ‘긴 이름’을 고르고 너비를 줄여 보세요. 이름은 여러 줄로 바뀌고
          스위치는 오른쪽에 남아요. 두 요소 사이는 12px 이상 띄워요.
        </p>
      </section>
    </div>
  )
}

export function RadiusArticle() {
  const [width, setWidth] = useState("넓은 화면")
  const radius = width === "넓은 화면" ? 40 : width === "중간 화면" ? 24 : 20
  return (
    <div className={common.article}>
      <section>
        <h2 id="example">모서리 비교</h2>
        <p>
          패널은 여유 공간에 따라 모서리 반경을 조절해요. 안쪽 요소는 크기에
          맞는 반경을 유지해요.
        </p>
        <Options
          label="화면 너비"
          values={["넓은 화면", "중간 화면", "좁은 화면"]}
          selected={width}
          onSelect={setWidth}
        />
        <div className={styles.radius} style={{ borderRadius: radius }}>
          <div
            className={styles.corner}
            aria-hidden
            style={{ width: radius, height: radius }}
          />
          <span>
            패널 <strong>{radius}px</strong>
          </span>
          <div className={styles.shape}>
            버튼 <strong>14px</strong>
          </div>
        </div>
      </section>
      <section>
        <h2 id="rules">크기별 반경</h2>
        <p>기본 패널의 반경은 놓을 공간의 너비에 맞춰요.</p>
        <Rules
          rows={[
            ["641px 이상", "40px"],
            ["421~640px", "24px"],
            ["420px 이하", "20px"],
          ]}
        />
        <p>
          버튼은 크기에 따라 10px, 12px, 14px로 둥글게 해요. 모달은 네 모서리를
          22px로 맞추고 하단 시트는 위쪽만 24px로 둥글게 해요.
        </p>
      </section>
      <section>
        <h2 id="check">둥근 손잡이</h2>
        <p>
          가로로 움직이는 손잡이는 양 끝을 반원으로 둥글게 처리하고 가운데를
          직선으로 이어요.
        </p>
        <Demo>
          <div className={styles.handles}>
            <Switch sample direction="1" aria-label="알림음" defaultChecked />
            <Slider
              aria-label="음량"
              sample
              direction="1"
              defaultValue={[60]}
              step={5}
            />
          </div>
        </Demo>
      </section>
    </div>
  )
}

export function SurfaceArticle() {
  const { contrast, style } = useAppearance()
  const [volume, setVolume] = useState(60)
  const [shadow, setShadow] = useState(true)
  return (
    <div
      className={common.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">표면 살펴보기</h2>
        <p>밝은 면끼리 맞닿을 때는 얕은 그림자나 선으로 경계를 보여줘요.</p>
        {!contrast && (
          <Options
            label="손잡이 그림자"
            values={["그림자 표시", "그림자 숨기기"]}
            selected={shadow ? "그림자 표시" : "그림자 숨기기"}
            onSelect={(v) => setShadow(v === "그림자 표시")}
          />
        )}
        <Demo>
          <div className={styles.control} data-shadow={contrast || shadow}>
            <span>음량</span>
            <Slider
              sample
              direction="1"
              aria-label="음량"
              aria-valuetext={volume + "%"}
              value={[volume]}
              onValueChange={([v]) => setVolume(v)}
              step={5}
            />
            <output>{volume}%</output>
          </div>
        </Demo>
      </section>
      <section>
        <h2 id="rules">면과 경계</h2>
        <Rules
          rows={[
            ["기본 배경", "밝은 화면은 #FFFFFF, 어두운 화면은 #1C222B를 써요."],
            ["카드와 목록", "같은 색의 면을 나눌 때는 1px 선을 써요."],
            ["모달과 시트", "배경을 어둡게 하고 떠 있는 면에 그림자를 더해요."],
          ]}
        />
      </section>
      <section>
        <h2 id="check">깊이와 그림자</h2>
        <p>
          손잡이의 그림자를 숨겨 보세요. 밝은 배경 위에서는 막대 밖으로 나온
          손잡이의 경계가 흐려져요.
        </p>
      </section>
    </div>
  )
}
