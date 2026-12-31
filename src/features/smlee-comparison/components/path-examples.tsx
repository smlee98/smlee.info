"use client"

import { useState } from "react"
import { ArrowLeft, ChevronRight } from "lucide-react"

import { BreadcrumbTrail } from "../controls/breadcrumb"
import { Button } from "../controls/button"
import { PageNavigation } from "../controls/pagination"
import styles from "./path-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"

const trails = {
  document: {
    items: ["문서", "디자인", "색상"],
    contents: ["문서 모음", "디자인 기준", "주요 동작은 파란색으로 표시해요."],
  },
  folder: {
    items: ["내 파일", "사진", "여행", "제주", "바다"],
    contents: [
      "폴더 목록",
      "사진 모음",
      "여행 사진",
      "제주 여행",
      "해변에서 찍은 사진 12장",
    ],
  },
  library: {
    items: ["도서관", "소설", "한국 소설"],
    contents: ["도서 분류", "소설 분류", "한국 소설 24권"],
  },
}

export function BreadcrumbsPreview() {
  const [current, setCurrent] = useState(1)
  return (
    <div className={styles.preview}>
      <BreadcrumbTrail
        items={["홈", "사진"]}
        current={current}
        onNavigate={setCurrent}
      />
      {current === 0 && (
        <Button
          type="button"
          variant="weak"
          size="sm"
          direction="1"
          onClick={() => setCurrent(1)}
        >
          사진 열기 <ChevronRight size={16} aria-hidden />
        </Button>
      )}
    </div>
  )
}

function PathExample({ kind }: { kind: keyof typeof trails }) {
  const { items, contents } = trails[kind]
  const [current, setCurrent] = useState(items.length - 1)
  const [previous, setPrevious] = useState<number>()
  const collapse = kind === "folder"
  const canReturn = kind === "library"
  const next = items[current + 1]

  function move(index: number) {
    setPrevious(current)
    setCurrent(index)
  }

  const source = `"use client"

import { useState } from "react"
import { ChevronRight${canReturn ? ", ArrowLeft" : ""} } from "lucide-react"
import { BreadcrumbTrail } from "${path}/controls/breadcrumb"
import { Button } from "${path}/controls/button"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/path-examples.module.css"

export function PathExample() {
  const items = ${JSON.stringify(items)}
  const contents = ${JSON.stringify(contents)}
  const [current, setCurrent] = useState(${current})
${
  canReturn
    ? `  const [previous, setPrevious] = useState<number | undefined>(${previous})
  function move(index: number) {
    setPrevious(current)
    setCurrent(index)
  }
`
    : ""
}  const next = items[current + 1]
  return (
    <PreviewSurface>
      <div className={styles.surface}>
        <BreadcrumbTrail items={items} current={current}
          onNavigate={${canReturn ? "move" : "setCurrent"}}${collapse ? " collapse" : ""} />
        <div className={styles.content}>
          <span role="status">{contents[current]}</span>
          {next && (
            <Button type="button" variant="weak" size="sm" direction="1" onClick={() => ${canReturn ? "move" : "setCurrent"}(current + 1)}>
              {next} <ChevronRight size={16} aria-hidden />
            </Button>
          )}
${
  canReturn
    ? `          {previous !== undefined && (
            <Button type="button" variant="weak" size="sm" direction="1" onClick={() => move(previous)}>
              <ArrowLeft size={16} aria-hidden /> 이전 위치로
            </Button>
          )}
`
    : ""
}        </div>
      </div>
    </PreviewSurface>
  )
}`

  return (
    <Specimen source={source}>
      <div className={styles.surface}>
        <BreadcrumbTrail
          items={items}
          current={current}
          onNavigate={move}
          collapse={collapse}
        />
        <div className={styles.content}>
          <span role="status">{contents[current]}</span>
          {next && (
            <Button
              type="button"
              variant="weak"
              size="sm"
              direction="1"
              onClick={() => move(current + 1)}
            >
              {next} <ChevronRight size={16} aria-hidden />
            </Button>
          )}
          {canReturn && previous !== undefined && (
            <Button
              type="button"
              variant="weak"
              size="sm"
              direction="1"
              onClick={() => move(previous)}
            >
              <ArrowLeft size={16} aria-hidden /> 이전 위치로
            </Button>
          )}
        </div>
      </div>
    </Specimen>
  )
}

export function BreadcrumbsExamples() {
  return (
    <>
      <section>
        <h2 id="example">현재 위치</h2>
        <p>
          문서에서 색상 기준까지 들어온 경로예요. 상위 항목을 누르면 그 위치의
          내용을 볼 수 있어요.
        </p>
        <PathExample kind="document" />
      </section>
      <section>
        <h2 id="usage">긴 경로 줄이기</h2>
        <p>
          첫 위치와 바로 위 폴더, 현재 위치를 남겨요. 말줄임표를 누르면 중간에
          숨긴 폴더도 열 수 있어요.
        </p>
        <PathExample kind="folder" />
      </section>
      <section>
        <h2 id="navigation">상위 경로로 이동</h2>
        <p>
          ‘도서관’을 누르면 첫 단계로 이동해요. ‘이전 위치로’를 누르면 방금 보던
          분류로 돌아와요.
        </p>
        <PathExample kind="library" />
      </section>
    </>
  )
}

const lists = {
  recent: [
    ["모바일 화면에서 글자가 커질 때", "일관된 여백을 만드는 방법"],
    ["버튼을 누르는 감각", "키보드로 폼 살펴보기"],
    ["어두운 화면의 색상", "긴 문장을 나누는 기준"],
  ],
  calendar: Array.from({ length: 12 }, (_, index) => [
    index + 1 + "월 첫째 주 · 독서 모임",
    index + 1 + "월 셋째 주 · 글쓰기 모임",
  ]),
  bookmarks: [
    ["한글 글꼴 자료", "모바일 접근성 안내"],
    ["색상 대비 검사", "키보드 탐색 예시"],
  ],
}

export function PaginationPreview() {
  const [page, setPage] = useState(2)
  return (
    <div className={styles.preview}>
      <PageNavigation
        compact
        page={page}
        totalPages={3}
        onPageChange={setPage}
      />
    </div>
  )
}

function PagesExample({ kind }: { kind: keyof typeof lists }) {
  const rows = lists[kind]
  const [page, setPage] = useState(kind === "calendar" ? 6 : 1)
  const title =
    kind === "recent" ? "최근 글" : kind === "calendar" ? "월별 모임" : "북마크"
  const source = `"use client"

import { useState } from "react"
import { PageNavigation } from "${path}/controls/pagination"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/path-examples.module.css"

export function PagesExample() {
  const rows = ${
    kind === "calendar"
      ? `Array.from({ length: 12 }, (_, index) => [
    (index + 1) + "월 첫째 주 · 독서 모임",
    (index + 1) + "월 셋째 주 · 글쓰기 모임",
  ])`
      : JSON.stringify(rows)
  }
  const [page, setPage] = useState(${page})
  return (
    <PreviewSurface>
      <div className={styles.surface}>
        <ul className={styles.rows} aria-label="${title}" aria-live="polite">
          {rows[page - 1].map((item) => <li key={item}>{item}</li>)}
        </ul>
        <PageNavigation page={page} totalPages={rows.length} onPageChange={setPage} />
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.surface}>
        <ul className={styles.rows} aria-label={title} aria-live="polite">
          {rows[page - 1].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <PageNavigation
          page={page}
          totalPages={rows.length}
          onPageChange={setPage}
        />
      </div>
    </Specimen>
  )
}

export function PaginationExamples() {
  return (
    <>
      <section>
        <h2 id="example">페이지 이동</h2>
        <p>
          페이지 번호나 양쪽 화살표를 누르면 최근 글 목록이 바뀌어요. 현재
          페이지는 파란색으로 표시해요.
        </p>
        <PagesExample kind="recent" />
      </section>
      <section>
        <h2 id="usage">페이지 생략</h2>
        <p>
          페이지가 많으면 처음과 마지막 번호, 현재 페이지 주변을 보여줘요. 좁은
          화면에서는 현재 번호와 전체 페이지 수를 표시해요.
        </p>
        <PagesExample kind="calendar" />
      </section>
      <section>
        <h2 id="disabled">처음과 마지막 페이지</h2>
        <p>
          첫 페이지에서는 이전 화살표가 비활성 상태예요. 마지막 페이지로
          이동하면 다음 화살표가 비활성화돼요.
        </p>
        <PagesExample kind="bookmarks" />
      </section>
    </>
  )
}
