"use client"

import { useState } from "react"

import { AgentProgress, type AgentAction } from "../controls/agent-progress"
import { PromptInput } from "../controls/prompt-input"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"
const prompt = { suggestion: "전시 관람 순서를 알려 주세요." }
const attachment = { initialText: "이 문서를 요약해 주세요." }
const reply = { initialText: "전시 소개를 써 주세요.", chooseMode: true }

function sendMessage(
  { text, files, mode }: { text: string; files: File[]; mode: string },
  signal: AbortSignal
) {
  return new Promise<string>((resolve) => {
    const timer = window.setTimeout(() => {
      const summary = files.length
        ? "첨부 파일 " + files.length + "개"
        : "메시지 " + text.length + "자"
      resolve(
        summary +
          "를 확인했어요. " +
          (mode === "자세히"
            ? "배경과 예시를 함께 정리할게요."
            : "핵심만 정리할게요.")
      )
    }, 2500)
    signal.addEventListener("abort", () => window.clearTimeout(timer), {
      once: true,
    })
  })
}

function PromptExample({
  settings,
}: {
  settings: typeof prompt | typeof attachment | typeof reply
}) {
  const source = `"use client"

import { PromptInput } from "${base}/controls/prompt-input"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  const settings = ${JSON.stringify(settings, null, 2)}
  return (
    <PreviewSurface>
      <PromptInput
        {...settings}
        onSend={async ({text, files, mode}, signal) => {
          await new Promise<void>(resolve => {
            const timer = window.setTimeout(resolve, 2500)
            signal.addEventListener("abort", () => {
              window.clearTimeout(timer)
              resolve()
            }, {once: true})
          })
          const summary = files.length ? "첨부 파일 " + files.length + "개" : "메시지 " + text.length + "자"
          return summary + "를 확인했어요. " + (mode === "자세히" ? "배경과 예시를 함께 정리할게요." : "핵심만 정리할게요.")
        }}
      />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <PromptInput {...settings} onSend={sendMessage} />
    </Specimen>
  )
}

export function PromptInputPreview() {
  return (
    <PromptInput initialText="전시 일정을 알려 주세요." onSend={sendMessage} />
  )
}

export function PromptInputExamples() {
  return (
    <>
      <section>
        <h2 id="example">메시지 작성</h2>
        <p>
          제안 문구를 눌러 초안을 채워 보세요. Enter로 보내고 Shift와 Enter를
          함께 눌러 줄을 바꿔요. 예시에서 작성한 내용과 파일은 외부로 전송되지
          않아요.
        </p>
        <PromptExample settings={prompt} />
      </section>
      <section>
        <h2 id="usage">파일 첨부</h2>
        <p>
          클립을 눌러 파일을 골라요. 파일 이름 옆의 X를 누르면 첨부가 해제돼요.
        </p>
        <PromptExample settings={attachment} />
      </section>
      <section>
        <h2 id="navigation">응답 중지</h2>
        <p>
          답변 방식을 고르고 메시지를 보내 보세요. 네모 버튼을 눌러 응답을
          중지하면 메시지를 수정하거나 첨부 파일을 바꿀 수 있어요.
        </p>
        <PromptExample settings={reply} />
      </section>
    </>
  )
}

const reading = {
  title: "독서 기록 요약",
  steps: [
    { title: "기록 불러오기", detail: "이번 달에 완독한 책 7권을 불러왔어요." },
    { title: "주제별 분류", detail: "소설 4권과 역사책 3권으로 나눠요." },
    { title: "요약 작성", detail: "주제별로 읽은 시간과 책 수를 정리해요." },
  ],
  completed: 1,
  phase: "running" as const,
}
const schedule = {
  title: "세미나 일정 공유",
  steps: [
    { title: "일정 확인", detail: "금요일 오후 2시에 회의실을 예약했어요." },
    { title: "참석자 확인", detail: "기획팀 4명이 참석해요." },
    {
      title: "일정 공유",
      detail: "팀 캘린더에 세미나 일정과 회의실 위치를 올려요.",
      notice: "기획팀 4명에게 금요일 오후 2시 세미나 일정을 공유할까요?",
      result: "기획팀 4명에게 금요일 오후 2시 세미나 일정을 공유했어요.",
    },
  ],
  completed: 2,
  phase: "approval" as const,
}
const archive = {
  title: "사진 정리",
  steps: [
    { title: "사진 선택", detail: "지난달에 찍은 사진 32장을 골랐어요." },
    {
      title: "날짜별 분류",
      detail: "촬영 날짜에 따라 사진을 나눠요.",
      notice: "사진의 촬영 날짜를 읽지 못했어요.",
    },
    { title: "앨범 만들기", detail: "촬영 날짜별로 앨범을 만들어요." },
  ],
  completed: 1,
  phase: "failed" as const,
}

type Plan = typeof reading | typeof schedule | typeof archive

function PlanExample({ plan }: { plan: Plan }) {
  const [completed, setCompleted] = useState(plan.completed)
  const [phase, setPhase] = useState<
    "running" | "approval" | "failed" | "stopped"
  >(plan.phase)
  function act(action: AgentAction) {
    if (action === "reset") {
      setCompleted(plan.completed)
      setPhase(plan.phase)
    } else if (action === "advance" || action === "approve") {
      setCompleted((n) => n + 1)
    } else if (action === "stop" || action === "decline") {
      setPhase("stopped")
    } else {
      setPhase(plan.phase === "approval" ? "approval" : "running")
    }
  }
  const source = `"use client"

import { useState } from "react"
import { AgentProgress, type AgentAction } from "${base}/controls/agent-progress"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  const plan = ${JSON.stringify(plan, null, 2)} as const
  const [completed, setCompleted] = useState<number>(plan.completed)
  const [phase, setPhase] = useState<"running" | "approval" | "failed" | "stopped">(plan.phase)
  const initial: string = plan.phase
  function act(action: AgentAction) {
    if (action === "reset") {
      setCompleted(plan.completed)
      setPhase(plan.phase)
    } else if (action === "advance" || action === "approve") {
      setCompleted(n => n + 1)
    } else if (action === "stop" || action === "decline") {
      setPhase("stopped")
    } else {
      setPhase(initial === "approval" ? "approval" : "running")
    }
  }
  return (
    <PreviewSurface>
      <AgentProgress title={plan.title} steps={plan.steps} completed={completed} phase={phase} onAction={act} />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <AgentProgress
        title={plan.title}
        steps={plan.steps}
        completed={completed}
        phase={phase}
        onAction={act}
      />
    </Specimen>
  )
}

export function AgentProgressPreview() {
  return <AgentProgress {...reading} compact />
}

export function AgentProgressExamples() {
  return (
    <>
      <section>
        <h2 id="example">작업 단계</h2>
        <p>
          단계 이름을 누르면 세부 내용을 볼 수 있어요. 다음 단계로 넘어가거나
          작업을 중지해 보세요.
        </p>
        <PlanExample plan={reading} />
      </section>
      <section>
        <h2 id="usage">실행 승인</h2>
        <p>
          일정을 공유할 사람과 시간을 확인하고 승인하거나 거절해요. 예시에서는
          실제로 일정을 공유하지 않아요.
        </p>
        <PlanExample plan={schedule} />
      </section>
      <section>
        <h2 id="navigation">다시 시도</h2>
        <p>
          날짜를 읽지 못했을 때는 사진 선택을 유지하고 분류 단계부터 다시
          시작해요.
        </p>
        <PlanExample plan={archive} />
      </section>
    </>
  )
}
