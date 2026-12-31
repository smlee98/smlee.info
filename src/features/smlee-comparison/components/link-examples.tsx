"use client"

import { useId, useRef, type MouseEvent } from "react"
import NextLink from "next/link"

import { Link } from "../controls/link"
import styles from "./link-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"

const source = (name: string, body: string, jump = false) => `"use client"

import NextLink from "next/link"
${jump ? 'import { useId, useRef, type MouseEvent } from "react"\n' : ""}import { Link } from "${path}/controls/link"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/link-examples.module.css"

export function ${name}() {
${body}
}`

export function LinkExamples() {
  const id = useId()
  const start = useRef<HTMLHeadingElement>(null)
  const end = useRef<HTMLHeadingElement>(null)

  function jump(
    event: MouseEvent<HTMLAnchorElement>,
    heading: HTMLHeadingElement | null
  ) {
    if (
      !heading ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    event.preventDefault()
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ block: "nearest" })
  }

  const code = source(
    "JumpExample",
    `  const id = useId()
  const start = useRef<HTMLHeadingElement>(null)
  const end = useRef<HTMLHeadingElement>(null)
  function jump(event: MouseEvent<HTMLAnchorElement>, heading: HTMLHeadingElement | null) {
    if (!heading || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ block: "nearest" })
  }
  return (
    <PreviewSurface>
      <div className={styles.jump}>
        <h3 id={id} ref={start} tabIndex={-1}>버튼 사용법</h3>
        <p>
          글자 크기는{" "}
          <Link asChild href="/foundation/typography">
            <NextLink href="/foundation/typography">타이포그래피</NextLink>
          </Link>
          에서 확인해요.
        </p>
        <Link href="/foundation/color" target="_blank">색상 기준 열기</Link>
        <Link href={"#" + id + "-example"} onClick={(event) => jump(event, end.current)}>
          크기 예시로 이동
        </Link>
        <h3 id={id + "-example"} ref={end} tabIndex={-1}>크기 예시</h3>
        <p>작은 버튼도 44px의 터치 영역을 확보해요.</p>
        <Link href={"#" + id} onClick={(event) => jump(event, start.current)}>
          버튼 사용법으로 돌아가기
        </Link>
      </div>
    </PreviewSurface>
  )`,
    true
  )
  return (
    <section>
      <h2 id="link">링크</h2>
      <p>
        문장 속 링크는 밑줄로 표시해요. 새 탭에서 열리는 링크에는 화살표를
        붙여요.
      </p>
      <Specimen source={code}>
        <div className={styles.jump}>
          <h3 id={id} ref={start} tabIndex={-1}>
            버튼 사용법
          </h3>
          <p>
            글자 크기는{" "}
            <Link asChild href="/foundation/typography">
              <NextLink href="/foundation/typography">타이포그래피</NextLink>
            </Link>
            에서 확인해요.
          </p>
          <Link href="/foundation/color" target="_blank">
            색상 기준 열기
          </Link>
          <Link
            href={"#" + id + "-example"}
            onClick={(event) => jump(event, end.current)}
          >
            크기 예시로 이동
          </Link>
          <h3 id={id + "-example"} ref={end} tabIndex={-1}>
            크기 예시
          </h3>
          <p>작은 버튼도 44px의 터치 영역을 확보해요.</p>
          <Link href={"#" + id} onClick={(event) => jump(event, start.current)}>
            버튼 사용법으로 돌아가기
          </Link>
        </div>
      </Specimen>
    </section>
  )
}
