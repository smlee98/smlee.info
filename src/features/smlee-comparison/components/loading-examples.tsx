"use client"

import { useRef, useState } from "react"
import { Bookmark, Search } from "lucide-react"

import { Button, Input } from "../controls"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../controls/empty-state"
import { Skeleton } from "../controls/skeleton"
import styles from "./loading-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"
const imports = `"use client"

import { useState } from "react"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/loading-examples.module.css"`

function ArticleRows({
  loading,
  titles,
  still = false,
}: {
  loading: boolean
  titles: string[]
  still?: boolean
}) {
  return (
    <ul className={styles.rows} aria-busy={loading}>
      {titles.map((title, index) => (
        <li key={title}>
          {loading ? (
            <>
              <Skeleton
                data-static={still || undefined}
                className={styles.thumbnail}
              />
              <div className={styles.lines}>
                <Skeleton data-static={still || undefined} />
                <Skeleton data-static={still || undefined} />
              </div>
            </>
          ) : (
            <>
              <svg aria-hidden viewBox="0 0 64 64" className={styles.thumbnail}>
                <rect
                  width="64"
                  height="64"
                  fill={["#c1d9f0", "#f4d3a8", "#cbdcc0"][index % 3]}
                />
                <circle cx="44" cy="18" r="7" fill="#fff8e2" />
                <path d="M0 43 17 23 41 48 51 35 64 49V64H0Z" fill="#527a79" />
              </svg>
              <div className={styles.lines}>
                <strong>{title}</strong>
                <span>12월 {index + 1}일</span>
              </div>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}

export function SkeletonPreview() {
  const [loading, setLoading] = useState(true)
  return (
    <Button
      className={styles.reading}
      type="button"
      aria-label={loading ? "내용 보기" : "다시 불러오기"}
      onClick={() => setLoading(!loading)}
    >
      {loading ? (
        <>
          <Skeleton asSpan className={styles.thumbnail} />
          <span className={styles.lines}>
            <Skeleton asSpan />
            <Skeleton asSpan />
          </span>
        </>
      ) : (
        <>
          <svg aria-hidden viewBox="0 0 64 64" className={styles.thumbnail}>
            <rect width="64" height="64" fill="#c1d9f0" />
            <circle cx="44" cy="18" r="7" fill="#fff8e2" />
            <path d="M0 43 17 23 41 48 51 35 64 49V64H0Z" fill="#527a79" />
          </svg>
          <span className={styles.lines}>
            <strong>산책</strong>
            <span className={styles.date}>12월 1일</span>
            <span className={styles.shortDate}>12.01</span>
          </span>
        </>
      )}
    </Button>
  )
}

function Articles({
  titles,
  still = false,
}: {
  titles: string[]
  still?: boolean
}) {
  const [loading, setLoading] = useState(true)
  const source = `${imports}
import { Button } from "${path}/controls"
import { Skeleton } from "${path}/controls/skeleton"

function ArticleRows({ loading, titles, still = false }: {
  loading: boolean
  titles: string[]
  still?: boolean
}) {
  return (
    <ul className={styles.rows} aria-busy={loading}>
      {titles.map((title, index) => (
        <li key={title}>
          {loading ? (
            <>
              <Skeleton data-static={still || undefined} className={styles.thumbnail} />
              <div className={styles.lines}>
                <Skeleton data-static={still || undefined} />
                <Skeleton data-static={still || undefined} />
              </div>
            </>
          ) : (
            <>
              <svg aria-hidden viewBox="0 0 64 64" className={styles.thumbnail}>
                <rect width="64" height="64" fill={["#c1d9f0", "#f4d3a8", "#cbdcc0"][index % 3]} />
                <circle cx="44" cy="18" r="7" fill="#fff8e2" />
                <path d="M0 43 17 23 41 48 51 35 64 49V64H0Z" fill="#527a79" />
              </svg>
              <div className={styles.lines}>
                <strong>{title}</strong>
                <span>12월 {index + 1}일</span>
              </div>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}

export function ReadingList() {
  const [loading, setLoading] = useState(true)
  return (
    <PreviewSurface>
      <div className={styles.demo}>
        <ArticleRows loading={loading} titles={${JSON.stringify(titles)}}${still ? " still" : ""} />
        <Button type="button" size="sm" variant="weak" onClick={() => setLoading(!loading)}>
          {loading ? "내용 보기" : "다시 불러오기"}
        </Button>
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.demo}>
        <ArticleRows loading={loading} titles={titles} still={still} />
        <Button
          type="button"
          size="sm"
          variant="weak"
          onClick={() => setLoading(!loading)}
        >
          {loading ? "내용 보기" : "다시 불러오기"}
        </Button>
      </div>
    </Specimen>
  )
}

export function SkeletonExamples() {
  return (
    <>
      <section>
        <h2 id="example">이미지와 글</h2>
        <p>
          이미지와 제목, 날짜가 들어갈 자리를 먼저 보여줘요. 내용을 표시해도
          글의 위치는 그대로예요.
        </p>
        <Articles titles={["겨울 산책"]} />
      </section>
      <section>
        <h2 id="usage">목록 불러오기</h2>
        <p>
          한 번에 불러올 글 수를 알면 같은 수의 자리를 남겨요. 세 글을 불러와
          목록의 높이를 비교해 보세요.
        </p>
        <Articles titles={["강변 산책", "노을 아래", "숲길의 아침"]} />
      </section>
      <section>
        <h2 id="navigation">동작 줄이기</h2>
        <p>
          기기에서 동작 줄이기를 켜면 밝기 변화가 멈춰요. 이 예시에서는 설정과
          관계없이 고정된 면을 보여줘요.
        </p>
        <Articles titles={["오늘의 기록"]} still />
      </section>
    </>
  )
}

export function EmptyStatePreview() {
  const [saved, setSaved] = useState(false)
  return (
    <Empty className={styles.compact}>
      <EmptyMedia>
        <Bookmark
          size={22}
          fill={saved ? "currentColor" : "none"}
          aria-hidden
        />
      </EmptyMedia>
      <EmptyTitle role="status">
        {saved ? "겨울 산책" : "저장한 글이 없어요"}
      </EmptyTitle>
      <Button
        type="button"
        size="sm"
        variant="weak"
        onClick={() => setSaved(!saved)}
      >
        {saved ? "저장 취소" : "첫 글 저장"}
      </Button>
    </Empty>
  )
}

function SavedList({
  saved,
  onChange,
}: {
  saved: boolean
  onChange: () => void
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Bookmark size={22} aria-hidden />
        </EmptyMedia>
        <EmptyTitle role="status">
          {saved ? "겨울 산책" : "저장한 글이 없어요"}
        </EmptyTitle>
        <EmptyDescription>
          {saved
            ? "읽기 목록에 담았어요."
            : "다시 읽을 글을 여기에 모아 보세요."}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          type="button"
          size="sm"
          variant={saved ? "weak" : "fill"}
          onClick={onChange}
        >
          {saved ? "저장 취소" : "‘겨울 산책’ 저장"}
        </Button>
      </EmptyContent>
    </Empty>
  )
}

function SaveExample() {
  const [saved, setSaved] = useState(false)
  return (
    <Specimen
      source={`${imports}
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "${path}/controls/empty-state"
import { Button } from "${path}/controls"
import { Bookmark } from "lucide-react"

function SavedList({ saved, onChange }: { saved: boolean; onChange: () => void }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><Bookmark size={22} aria-hidden /></EmptyMedia>
        <EmptyTitle role="status">{saved ? "겨울 산책" : "저장한 글이 없어요"}</EmptyTitle>
        <EmptyDescription>{saved ? "읽기 목록에 담았어요." : "다시 읽을 글을 여기에 모아 보세요."}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" size="sm" variant={saved ? "weak" : "fill"} onClick={onChange}>
          {saved ? "저장 취소" : "‘겨울 산책’ 저장"}
        </Button>
      </EmptyContent>
    </Empty>
  )
}

export function FirstSave() {
  const [saved, setSaved] = useState(false)
  return (
    <PreviewSurface>
      <div className={styles.demo}>
        <SavedList saved={saved} onChange={() => setSaved(!saved)} />
      </div>
    </PreviewSurface>
  )
}`}
    >
      <div className={styles.demo}>
        <SavedList saved={saved} onChange={() => setSaved(!saved)} />
      </div>
    </Specimen>
  )
}

function SearchResults({
  value,
  onChange,
}: {
  value: string
  onChange: (next: string) => void
}) {
  const field = useRef<HTMLInputElement>(null)
  const results = ["겨울 산책", "봄의 정원"].filter((title) =>
    title.includes(value.trim())
  )
  return (
    <>
      <Input
        ref={field}
        type="search"
        aria-label="글 제목 검색"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
      {results.length ? (
        <ul className={styles.results} aria-live="polite">
          {results.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search size={22} aria-hidden />
            </EmptyMedia>
            <EmptyTitle role="status">검색 결과가 없어요</EmptyTitle>
            <EmptyDescription>
              다른 제목으로 찾거나 검색어를 지워 보세요.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              size="sm"
              variant="weak"
              onClick={() => {
                onChange("")
                field.current?.focus()
              }}
            >
              검색어 지우기
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </>
  )
}

function SearchExample() {
  const [value, setValue] = useState("여름")
  return (
    <Specimen
      source={`${imports}
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "${path}/controls/empty-state"
import { Button, Input } from "${path}/controls"
import { Search } from "lucide-react"
import { useRef } from "react"

function SearchResults({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const field = useRef<HTMLInputElement>(null)
  const results = ["겨울 산책", "봄의 정원"].filter(title => title.includes(value.trim()))
  return (
    <>
      <Input ref={field} type="search" aria-label="글 제목 검색" value={value} onChange={event => onChange(event.currentTarget.value)} />
      {results.length ? (
        <ul className={styles.results} aria-live="polite">
          {results.map(title => <li key={title}>{title}</li>)}
        </ul>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><Search size={22} aria-hidden /></EmptyMedia>
            <EmptyTitle role="status">검색 결과가 없어요</EmptyTitle>
            <EmptyDescription>다른 제목으로 찾거나 검색어를 지워 보세요.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button type="button" size="sm" variant="weak" onClick={() => {
              onChange("")
              field.current?.focus()
            }}>검색어 지우기</Button>
          </EmptyContent>
        </Empty>
      )}
    </>
  )
}

export function TitleSearch() {
  const [value, setValue] = useState("여름")
  return (
    <PreviewSurface>
      <div className={styles.demo}>
        <SearchResults value={value} onChange={setValue} />
      </div>
    </PreviewSurface>
  )
}`}
    >
      <div className={styles.demo}>
        <SearchResults value={value} onChange={setValue} />
      </div>
    </Specimen>
  )
}

function FilteredList({
  filtered,
  onChange,
}: {
  filtered: boolean
  onChange: () => void
}) {
  return (
    <>
      <div className={styles.conditions}>
        <span>{filtered ? "이번 주" : "전체 기간"}</span>
        <Button type="button" size="sm" variant="weak" onClick={onChange}>
          {filtered ? "조건 해제" : "이번 주만 보기"}
        </Button>
      </div>
      {filtered ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle role="status">이번 주에 읽은 글이 없어요</EmptyTitle>
            <EmptyDescription>
              기간을 넓히면 이전에 읽은 글을 볼 수 있어요.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className={styles.results} aria-live="polite">
          <li>지난주 · 강변 산책</li>
          <li>지난달 · 노을 아래</li>
        </ul>
      )}
    </>
  )
}

function FilterExample() {
  const [filtered, setFiltered] = useState(true)
  return (
    <Specimen
      source={`${imports}
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "${path}/controls/empty-state"
import { Button } from "${path}/controls"

function FilteredList({ filtered, onChange }: { filtered: boolean; onChange: () => void }) {
  return (
    <>
      <div className={styles.conditions}>
        <span>{filtered ? "이번 주" : "전체 기간"}</span>
        <Button type="button" size="sm" variant="weak" onClick={onChange}>{filtered ? "조건 해제" : "이번 주만 보기"}</Button>
      </div>
      {filtered ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle role="status">이번 주에 읽은 글이 없어요</EmptyTitle>
            <EmptyDescription>기간을 넓히면 이전에 읽은 글을 볼 수 있어요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className={styles.results} aria-live="polite">
          <li>지난주 · 강변 산책</li>
          <li>지난달 · 노을 아래</li>
        </ul>
      )}
    </>
  )
}

export function ReadingHistory() {
  const [filtered, setFiltered] = useState(true)
  return (
    <PreviewSurface>
      <div className={styles.demo}>
        <FilteredList filtered={filtered} onChange={() => setFiltered(!filtered)} />
      </div>
    </PreviewSurface>
  )
}`}
    >
      <div className={styles.demo}>
        <FilteredList
          filtered={filtered}
          onChange={() => setFiltered(!filtered)}
        />
      </div>
    </Specimen>
  )
}

export function EmptyStateExamples() {
  return (
    <>
      <section>
        <h2 id="example">첫 글 저장하기</h2>
        <p>
          저장한 글이 없을 때 이 목록에 무엇을 담을 수 있는지 알려줘요. 첫 글을
          저장하고 다시 취소해 보세요.
        </p>
        <SaveExample />
      </section>
      <section>
        <h2 id="usage">검색 결과가 없을 때</h2>
        <p>
          ‘겨울’로 바꿔서 제목을 찾아보세요. 검색어를 지우면 두 글이 다시
          나타나요.
        </p>
        <SearchExample />
      </section>
      <section>
        <h2 id="navigation">조건 해제하기</h2>
        <p>
          이번 주에 읽은 글이 없어요. 조건을 해제하면 지난주와 지난달에 읽은
          글도 볼 수 있어요.
        </p>
        <FilterExample />
      </section>
    </>
  )
}
