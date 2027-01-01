import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import {
  ChatMessagePreview,
  MarkdownExamples,
} from "../components/message-examples"
import { ChatMessage } from "./chat-message"
import { MarkdownText } from "./markdown-text"
import { PromptInput } from "./prompt-input"
import { StreamingText } from "./streaming-text"

describe("대화 메시지", () => {
  it("목록에서 짧은 질문과 한 줄 답변을 함께 보여줘요", () => {
    const html = renderToStaticMarkup(createElement(ChatMessagePreview))
    expect(html).toContain("언제 걸을까요?")
    expect(html).toContain("<strong>오후 6시</strong>쯤이 좋아요.")
  })

  it("질문은 원문으로, 답변은 마크다운으로 표시하고 첫 답변에서 이전 이동을 막아요", () => {
    const html = renderToStaticMarkup(
      createElement(ChatMessage, {
        question: "**언제** 출발할까요?",
        quote: "산책을 가요.",
        replies: ["**오후 6시**에 출발해요.", "해 질 무렵이 좋아요."],
      })
    )
    expect(html).toContain("<blockquote>산책을 가요.</blockquote>")
    expect(html).toContain("**언제** 출발할까요?")
    expect(html).toContain("<strong>오후 6시</strong>")
    expect(html).not.toContain("해 질 무렵이 좋아요.")
    expect(html).toMatch(/<button[^>]+aria-label="이전 답변"[^>]+disabled=""/)
    expect(html).toContain("1 / 2")
  })

  it("답변이 하나일 때는 평가와 복사만 표시해요", () => {
    const html = renderToStaticMarkup(
      createElement(ChatMessage, {
        question: "준비물은?",
        replies: ["물 한 병을 준비해요."],
      })
    )
    expect(html).toContain('aria-label="답변 복사"')
    expect(html).toContain('aria-pressed="false"')
    expect(html).not.toContain("다음 답변")
  })

  it("같은 출처를 여러 번 인용해도 링크는 한 번만 보여줘요", () => {
    const html = renderToStaticMarkup(
      createElement(ChatMessage, {
        question: "아이콘 크기는?",
        replies: ["**작은 버튼**은 16px이에요.[1] 선 굵기는 2예요.[1]"],
        sources: [
          {
            title: "아이콘 크기",
            excerpt: "작은 버튼은 16px이에요.",
            href: "/foundation/icons#rules",
          },
        ],
      })
    )
    expect(html.match(/aria-label="1번 출처 · 아이콘 크기"/g)).toHaveLength(2)
    expect(html.match(/href="\/foundation\/icons#rules"/g)).toHaveLength(1)
    expect(html).toContain("<strong>작은 버튼</strong>")
  })

  it("코드와 링크의 숫자, 목록에 없는 번호는 인용 버튼으로 바꾸지 않아요", () => {
    const html = renderToStaticMarkup(
      createElement(ChatMessage, {
        question: "어떤 자료인가요?",
        replies: ["`[1]` [자료 [1]](/foundation) [2]"],
        sources: [
          { title: "자료", excerpt: "내용", href: "javascript:void(0)" },
        ],
      })
    )
    expect(html).toContain("<code>[1]</code>")
    expect(html).toContain(">자료 [1]</a>")
    expect(html).toContain("[2]")
    expect(html).not.toContain("번 출처")
    expect(html).not.toContain("javascript:")
  })
})

describe("후속 질문", () => {
  const props = {
    initialAnswer: "사진전은 2층에서 열려요.",
    followUps: ["입장료는 얼마인가요?", "몇 시에 시작하나요?"],
    onSend: async () => "답변",
  }

  it("답변과 입력칸 사이에 질문을 보여줘요", () => {
    const html = renderToStaticMarkup(createElement(PromptInput, props))
    expect(html.indexOf(props.initialAnswer)).toBeLessThan(
      html.indexOf(props.followUps[0])
    )
    expect(html.indexOf(props.followUps[1])).toBeLessThan(
      html.indexOf("<textarea")
    )
    expect(html).toContain('aria-label="후속 질문"')
  })

  it("초안이 있으면 입력값을 유지하고 후속 질문은 숨겨요", () => {
    const html = renderToStaticMarkup(
      createElement(PromptInput, {
        ...props,
        initialText: "전시는 몇 층인가요?",
      })
    )
    expect(html).toContain("전시는 몇 층인가요?")
    expect(html).not.toContain("입장료는 얼마인가요?")
  })
})

describe("마크다운", () => {
  it("일정표에 시간과 짧은 일정을 나란히 표시해요", () => {
    const html = renderToStaticMarkup(createElement(MarkdownExamples))
    expect(html).toContain("<td>14:00</td><td>미술관</td>")
    expect(html).toContain("<td>16:00</td><td>산책</td>")
  })

  it("독립 문서에서만 별도 면을 쓰고 원문 안의 HTML과 외부 이미지를 실행하지 않아요", () => {
    const value =
      "### 준비물\n\n- [x] 물\n\n![풍경](https://example.com/photo.png)\n\n<script>alert(1)</script>"
    const html = renderToStaticMarkup(
      createElement(MarkdownText, { value, paper: true })
    )
    expect(html).toContain('data-paper="true"')
    expect(html).toContain("<h3>준비물</h3>")
    expect(html).toContain('aria-label="완료"')
    expect(html).toContain("풍경")
    expect(html).not.toMatch(/<(img|script)\b/)
    expect(
      renderToStaticMarkup(createElement(MarkdownText, { value }))
    ).not.toContain("data-paper")
  })
})

describe("스트리밍 텍스트", () => {
  it("목록에서는 문장 중간에 멈추고 나머지 단어를 읽지 않도록 숨겨요", () => {
    const text = "강을 따라 걸으면 작은 광장이 보여요."
    const html = renderToStaticMarkup(
      createElement(StreamingText, { text, compact: true })
    )
    expect(html).toContain('role="status" class="sr-only">일시 중지')
    expect(html).toMatch(
      /<span[^>]+data-latest="true"[^>]*>걸으면 <\/span><span aria-hidden="true"[^>]*>작은 광장이 보여요\.<\/span>/
    )
    expect(
      renderToStaticMarkup(createElement(StreamingText, { text }))
    ).toContain(text)
  })
})
