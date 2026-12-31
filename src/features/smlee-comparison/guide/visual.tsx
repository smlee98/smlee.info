"use client"

import { useId, useState, type ReactNode } from "react"
import { ArrowLeft, Check, House, type LucideIcon } from "lucide-react"

import { Slider, Switch } from "../controls"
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
  ["버튼과 소제목", 16, 24, 600],
  ["알림 항목", 16, 24, 500],
  ["본문 설명", 14, 20, 450],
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
          같은 문구를 제목, 버튼, 항목 이름, 설명에 넣어 보세요. Wanted Sans의
          크기와 굵기에 따라 먼저 읽히는 부분이 달라져요.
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
          기본 글자 크기가 16px일 때의 기준이에요. 글자 크기, 줄 높이, 굵기를
          순서대로 읽어 보세요.
        </p>
        <Rules
          rows={[
            ...typeRows.map(([role, size, line, weight]): [string, string] => [
              role,
              size + " / " + line + "px · " + weight,
            ]),
            ["돌아가기", "15 / 20px · 550"],
            ["수치와 보조 버튼", "14 / 20px · 500"],
            ["기본형 결과", "13 / 20px · 450"],
            ["알림 설정의 이전 값", "13 / 20px · 500"],
            ["하단 탭 제목", "15 / 22px · 600"],
            ["차트 수치와 항목 이름", "13 / 16px, 12 / 16px · 500"],
          ]}
        />
        <p>
          제목은 자간을 −0.4px, 나머지 글자는 −0.3px로 맞춰요. 음량처럼 계속
          바뀌는 숫자는 자릿수마다 너비를 같게 해요.
        </p>
      </section>
      <section>
        <h2 id="check">긴 문장과 확대</h2>
        <p>
          ‘마감 하루 전부터 매일 알림 받기’를 입력하고 200%로 키워 보세요.
          한글은 단어 단위로 줄을 바꾸고, 한 단어가 화면보다 길면 중간에서
          나눠요. 두 줄이 되어도 아래 문구가 가려지지 않도록 높이를 늘려요.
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
        <p>
          화살표, 완료 표시, 하단 탭 아이콘을 실제 크기로 비교해요. 조작 영역을
          표시하면 작은 아이콘 주위에 얼마나 여유가 필요한지 볼 수 있어요.
        </p>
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
        </Demo>
        <p className={common.note}>
          점선은 44×44px 조작 영역을 보여줘요. 저장 완료 표시는 저장 버튼 안에
          들어가요.
        </p>
      </section>
      <section>
        <h2 id="rules">크기와 선 굵기</h2>
        <Rules
          rows={[
            ["돌아가기", "16px 화살표와 ‘돌아가기’ 문구를 나란히 둬요."],
            ["저장 완료", "24 단위 도형에 선 굵기 2를 쓰고 20px로 그려요."],
            ["하단 탭", "24px 아이콘에 선 굵기 2.35를 써요."],
          ]}
        />
        <p>
          버튼에 그림과 문구를 함께 쓸 때는 8px을 띄워요. 글자가 두 줄로
          늘어나도 그림은 문구 전체의 가운데에 맞춰요.
        </p>
      </section>
      <section>
        <h2 id="check">이름과 조작 영역</h2>
        <p>
          아이콘만 있는 버튼에도 ‘돌아가기’처럼 실행할 행동을 이름으로 붙여요.
          글자가 이미 뜻을 전하면 그림은 보조 기술에서 숨겨요. 키보드로 이동해
          버튼 전체에 초점선이 보이는지 확인해요.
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
        <p>
          버튼 두 개가 한 줄에 놓일 때와 세로로 쌓일 때를 비교해 보세요. 표시한
          길이는 두 면 사이의 거리예요.
        </p>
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
            <span>알림 설정 저장하기</span>
          </div>
        </Demo>
      </section>
      <section>
        <h2 id="rules">간격 정하기</h2>
        <Rules
          rows={[
            ["버튼 사이", "가로로 12px, 세로로 8px을 띄워요."],
            [
              "항목과 스위치",
              "항목 이름 끝과 스위치 사이에 최소 12px을 확보해요.",
            ],
            [
              "저장과 되돌리기",
              "알림 설정에서 함께 쓰는 두 동작 사이를 4px 띄워요.",
            ],
            [
              "버튼 안쪽",
              "큰 버튼은 위아래 16px, 좌우 10px을 두고 아이콘과 문구는 8px 띄워요.",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="check">좁은 화면</h2>
        <p>
          버튼을 놓을 영역의 너비가 359px 이하이면 버튼을 세로로 쌓아요. 그보다
          넓은 화면에서도 긴 문구가 잘리지 않도록 버튼의 높이와 줄바꿈을
          확인해요.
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
        <p>
          알림 설정의 너비를 줄이고 긴 이름을 선택해 보세요. 스위치가 오른쪽에
          고정되고 이름이 남은 공간에서 줄을 바꿔요.
        </p>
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
            [
              "항목 너비",
              "알림 설정은 최대 320px 안에 두고 좁은 화면에서는 가용 너비에 맞춰요.",
            ],
            [
              "행 높이",
              "최소 68px을 확보해요. 좁은 화면에서는 62px부터 시작해요.",
            ],
            [
              "결과 표시",
              "저장 결과가 나타나도 다음 항목이 밀리지 않도록 두 줄 높이를 미리 확보해요.",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="check">긴 항목 이름</h2>
        <p>
          긴 이름을 선택하고 너비를 가장 좁게 줄여 보세요. 이름과 손잡이 사이에
          12px 이상 남아야 해요. 항목을 두 줄로 나눠도 스위치 중심은 행의
          가운데에 맞춰요.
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
          화면 너비에 따라 기본형 패널의 모서리를 바꿔 보세요. 패널 안에 있는
          버튼의 반경은 14px로 유지돼요.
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
        <Rules
          rows={[
            [
              "기본형 패널",
              "패널을 놓을 영역이 641px 이상이면 40px, 421~640px이면 24px, 420px 이하이면 20px을 써요.",
            ],
            ["알림 설정 패널", "좁은 화면에서도 24px로 유지해요."],
            [
              "버튼",
              "작은 버튼은 높이 36px에 반경 10px, 중간 버튼은 44px에 12px, 큰 버튼은 56px에 14px을 써요.",
            ],
            ["토스트와 알림", "모서리는 14px로 맞춰요."],
          ]}
        />
      </section>
      <section>
        <h2 id="check">둥근 손잡이</h2>
        <p>
          스위치 손잡이는 37×24px, 음량 손잡이는 36×24px이에요. 양 끝을 반원으로
          처리하고 가운데는 평평하게 이어서 가로로 움직이는 방향을 보여줘요.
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
        {contrast ? (
          <p>
            음량을 바꿔 보세요. 손잡이가 막대의 밝은 부분을 지나갈 때도 안쪽의
            2px 선으로 경계를 확인할 수 있어요.
          </p>
        ) : (
          <>
            <p>
              손잡이 그림자를 끄고 음량을 바꿔 보세요. 손잡이가 밝은 막대
              가장자리와 만날 때 경계가 얼마나 잘 보이는지 살펴보세요.
            </p>
            <Options
              label="손잡이 그림자"
              values={["그림자 표시", "그림자 숨기기"]}
              selected={shadow ? "그림자 표시" : "그림자 숨기기"}
              onSelect={(v) => setShadow(v === "그림자 표시")}
            />
          </>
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
        {!contrast && (
          <p className={common.note}>
            막대와 손잡이가 모두 밝은 색이면 얕은 그림자가 두 면의 경계를
            드러내요.
          </p>
        )}
      </section>
      <section>
        <h2 id="rules">면과 경계</h2>
        <Rules
          rows={[
            ["기본 배경", "밝은 화면은 #FFFFFF, 어두운 화면은 #1C222B를 써요."],
            ["패널", "배경과 이어지는 면은 1px 구분선으로 나눠요."],
            ["토스트와 알림", "상태 색을 18% 섞은 1px 선을 안쪽에 그려요."],
            [
              "버튼과 하단 탭",
              "바탕은 단색으로 두고 선택이나 누름에 따라 필요한 부분만 움직여요.",
            ],
            [
              "음량 막대",
              "현재 값까지는 주요 동작 색으로 채우고 나머지는 선택 배경색을 써요.",
            ],
          ]}
        />
      </section>
      <section>
        <h2 id="check">깊이와 그림자</h2>
        <p>
          음량 손잡이에는 검정 20%로 아래쪽 2px, 흐림 6px의 그림자를 써요.
          스위치 손잡이는 검정 8%로 아래쪽 1px, 흐림 2px만 더해요.
        </p>
      </section>
    </div>
  )
}
