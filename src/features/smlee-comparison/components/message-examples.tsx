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
  question: "산책하기 좋은 시간은?",
  replies: ["해 질 무렵이 좋아요. **오후 6시**에 출발해 보세요."] as const,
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
    quote: "해 질 무렵이 좋아요.",
    question: "사진도 찍고 싶다면요?",
    replies: [
      "해 지기 **30분 전**에 도착하면 밝은 하늘과 노을을 모두 담을 수 있어요.",
    ] as const,
  }
  const versions = {
    question: "한강에서 걷기 좋은 코스를 알려줘.",
    replies: [
      "여의나루역에서 출발해 **물빛광장**까지 걸어 보세요. 강변을 따라 산책할 수 있어요.",
      "뚝섬유원지역에서 **서울숲**까지 걸어 보세요. 강변에서 숲길로 이어져요.",
      "반포한강공원에서 **세빛섬**을 돌아오는 길은 저녁에 조명이 들어와요.",
    ] as const,
  }
  return (
    <>
      <section>
        <h2 id="example">질문과 답변</h2>
        <p>
          답변 아래에서 문장을 복사하거나 평가해 보세요. 같은 평가를 한 번 더
          누르면 선택이 풀려요.
        </p>
        <Specimen source={source("ChatMessage", question)}>
          <ChatMessage {...question} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">인용 답변</h2>
        <p>
          이전 답변의 한 문장을 인용하면 후속 질문이 어떤 내용을 가리키는지 알
          수 있어요.
        </p>
        <Specimen source={source("ChatMessage", quote)}>
          <ChatMessage {...quote} />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">답변 비교</h2>
        <p>
          화살표로 세 가지 산책 코스를 비교해 보세요. 각 답변에 남긴 평가는 따로
          유지돼요.
        </p>
        <Specimen source={source("ChatMessage", versions)}>
          <ChatMessage {...versions} />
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
        <p>제목 아래에 준비물을 나열하고 챙긴 항목에만 체크 표시를 넣어요.</p>
        <Specimen
          source={source("MarkdownText", { value: packing, paper: true })}
        >
          <MarkdownText value={packing} paper />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">인용과 표</h2>
        <p>일정이 바뀌는 조건은 인용문으로, 시간과 장소는 표로 정리했어요.</p>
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
        <p>
          다시 보기를 누르면 한 단어씩 나타나요. 중지한 뒤 계속을 누르면 다음
          단어부터 이어져요.
        </p>
        <Specimen source={source("StreamingText", { text: walk })}>
          <StreamingText text={walk} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">표시 속도</h2>
        <p>
          다시 보기를 누르고 속도를 바꿔 보세요. 이미 표시된 문장은 그대로
          남아요.
        </p>
        <SpeedExample />
      </section>
      <section>
        <h2 id="navigation">여러 문단</h2>
        <p>
          다시 보기를 누르면 첫 문장부터 시작해 원문의 줄바꿈과 문단 간격을
          유지해요.
        </p>
        <Specimen source={source("StreamingText", { text: paragraphs })}>
          <StreamingText text={paragraphs} />
        </Specimen>
      </section>
    </>
  )
}
