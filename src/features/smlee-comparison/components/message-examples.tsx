"use client"

import { useState } from "react"

import { ChatMessage } from "../controls/chat-message"
import { MarkdownText } from "../controls/markdown-text"
import { StreamingText } from "../controls/streaming-text"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

function source(
  component: "ChatMessage" | "MarkdownText" | "StreamingText",
  props: Record<string, unknown>
) {
  const file = {
    ChatMessage: "chat-message",
    MarkdownText: "markdown-text",
    StreamingText: "streaming-text",
  }[component]
  const attributes = Object.entries(props)
    .map(([key, value]) => key + "={" + JSON.stringify(value) + "}")
    .join(" ")
  return `"use client"

import { ${component} } from "${base}/controls/${file}"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  return (
    <PreviewSurface>
      <${component} ${attributes} />
    </PreviewSurface>
  )
}`
}

const question = {
  question: "한강에서 노을을 보려면 언제 출발할까요?",
  replies: [
    "오늘은 **오후 6시**에 여의나루역에서 출발해 보세요. 30분쯤 걸으면 해가 질 무렵에 물빛광장에 도착해요.",
  ] as const,
}

export function ChatMessagePreview() {
  return (
    <ChatMessage
      question="언제 걸을까요?"
      replies={["**오후 6시**쯤이 좋아요."]}
      compact
    />
  )
}

export function ChatMessageExamples() {
  const quote = {
    quote: "오늘은 오후 6시에 여의나루역에서 출발해 보세요.",
    question: "노을이 지기 전에도 사진을 찍고 싶어요.",
    replies: [
      "**오후 5시 30분**에 출발해 보세요. 물빛광장에 도착하면 해가 지기 전까지 30분 정도 여유가 있어요.",
    ] as const,
  }
  const versions = {
    question: "여의나루역에서 출발하는 산책 코스를 추천해 주세요.",
    replies: [
      "강을 따라 **물빛광장**까지 걸어 보세요. 약 30분이면 도착해요.",
      "짧게 걷고 싶다면 **한강공원 잔디밭**에서 쉬어 가세요. 역에서 약 10분 거리예요.",
      "노을을 보며 더 걷고 싶다면 물빛광장을 지나 **국회의사당**까지 이어서 걸어 보세요. 약 50분 걸려요.",
    ] as const,
  }
  const cited = {
    question:
      "작은 버튼에 글자와 아이콘을 같이 넣을 때 크기를 어떻게 맞추나요?",
    replies: [
      "버튼 안의 아이콘은 **16px**로 맞춰요.[1] 항목 이름도 16px로 쓰고 보조 설명은 14px로 줄여요.[2] 아이콘은 크기를 줄여도 선 굵기 2를 유지해요.[1]",
    ] as const,
    sources: [
      {
        title: "아이콘 크기",
        excerpt:
          "작은 버튼은 16px, 중간 버튼은 18px, 큰 버튼은 20px로 맞춰요. 선 굵기는 모두 2예요.",
        href: "/foundation/icons#rules",
      },
      {
        title: "글자 위계",
        excerpt:
          "항목 이름은 16px에 줄 높이 24px, 보조 설명은 14px에 줄 높이 20px을 사용해요.",
        href: "/foundation/typography#rules",
      },
    ],
  }
  return (
    <>
      <section>
        <h2 id="example">질문과 답변</h2>
        <p>같은 평가를 다시 누르면 선택이 풀려요.</p>
        <Specimen source={source("ChatMessage", question)}>
          <ChatMessage {...question} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">인용 답변</h2>
        <Specimen source={source("ChatMessage", quote)}>
          <ChatMessage {...quote} />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">답변 비교</h2>
        <p>답변을 바꿔도 각 답변에 남긴 평가는 따로 유지돼요.</p>
        <Specimen source={source("ChatMessage", versions)}>
          <ChatMessage {...versions} />
        </Specimen>
      </section>
      <section>
        <h2 id="sources">답변의 출처</h2>
        <p>문장 옆 번호를 누르면 해당 근거를 읽고 원문으로 이동할 수 있어요.</p>
        <Specimen source={source("ChatMessage", cited)}>
          <ChatMessage {...cited} />
        </Specimen>
      </section>
    </>
  )
}

const packing = "### 산책 준비물\n\n- [x] 물 한 병\n- [ ] 가벼운 겉옷"

export function MarkdownPreview() {
  return <MarkdownText value={packing} paper />
}

export function MarkdownExamples() {
  const plan =
    "> 비가 오면 실내 전시로 바꿔요.\n\n| 시간 | 일정 |\n| --- | --- |\n| 14:00 | 미술관 |\n| 16:00 | 산책 |"
  const code =
    "걷는 시간과 쉬는 시간을 더해 산책 시간을 분 단위로 계산해요.\n\n```ts\nconst walk = 40\nconst rest = 15\n\nconst total =\n  walk + rest\n```"
  return (
    <>
      <section>
        <h2 id="example">제목과 목록</h2>
        <Specimen
          source={source("MarkdownText", { value: packing, paper: true })}
        >
          <MarkdownText value={packing} paper />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">인용과 표</h2>
        <Specimen source={source("MarkdownText", { value: plan, paper: true })}>
          <MarkdownText value={plan} paper />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">코드 블록</h2>
        <p>
          코드 블록 오른쪽의 복사 버튼을 누르면 설명을 제외한 코드만 복사돼요.
        </p>
        <Specimen source={source("MarkdownText", { value: code, paper: true })}>
          <MarkdownText value={code} paper />
        </Specimen>
      </section>
    </>
  )
}

const walk =
  "지하철역에서 나와 강을 따라 걸으면 작은 광장이 보여요. 다리를 건너기 전에 잠깐 쉬어 가세요."

export function StreamingTextPreview() {
  return <StreamingText text="강을 따라 걸으면 작은 광장이 보여요." compact />
}

function SpeedExample() {
  const [interval, setInterval] = useState(320)
  const props = {
    text: "해가 지면 다리 아래로 조명이 켜지고 강물에 불빛이 비쳐요.",
    interval,
  }
  return (
    <Specimen
      source={source("StreamingText", props)}
      tools={
        <ToggleGroup
          type="single"
          aria-label="표시 속도"
          value={String(interval)}
          onValueChange={(value) => {
            if (value) setInterval(Number(value))
          }}
        >
          <ToggleGroupItem value="320">천천히</ToggleGroupItem>
          <ToggleGroupItem value="120">빠르게</ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <StreamingText {...props} />
    </Specimen>
  )
}

export function StreamingTextExamples() {
  const paragraphs =
    "강변을 따라 10분쯤 걸어 보세요.\n\n오른쪽으로 난 계단을 오르면 전망대에서 노을을 볼 수 있어요."
  return (
    <>
      <section>
        <h2 id="example">문장 이어 쓰기</h2>
        <p>중지한 뒤 계속을 누르면 다음 단어부터 이어져요.</p>
        <Specimen source={source("StreamingText", { text: walk })}>
          <StreamingText text={walk} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">표시 속도</h2>
        <p>속도를 바꿔도 이미 표시된 문장은 남아요.</p>
        <SpeedExample />
      </section>
      <section>
        <h2 id="navigation">여러 문단</h2>
        <p>문장이 나타나는 동안에도 원문의 줄바꿈과 문단 간격을 유지해요.</p>
        <Specimen source={source("StreamingText", { text: paragraphs })}>
          <StreamingText text={paragraphs} />
        </Specimen>
      </section>
    </>
  )
}
