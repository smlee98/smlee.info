import { USER } from "@/features/portfolio/data/user"

export const PORTFOLIO_FAQ_TITLE = "프로젝트에서 내린 선택"

export function getFaqDocumentHref(href: string) {
  return new URL(href, USER.website).href
}

type FaqItem = {
  id: string
  question: string
  answer: string[]
  related: { label: string; href: string }
}

export const PORTFOLIO_FAQ: FaqItem[] = [
  {
    id: "homepage-operations",
    question: "회사 홈페이지에 왜 편집기까지 만들었나요?",
    answer: [
      "홈페이지의 사용자는 방문자만이 아니에요. 고객은 솔루션을 알아보고 자료를 찾거나 문의하고, 담당자는 공지와 자료를 계속 올려야 하니까요.",
      "Next.js로 두 화면을 함께 만들었어요. 담당자는 편집기와 게시판에서 개발자에게 부탁하지 않고 공지와 자료를 고쳐 올릴 수 있어요. 공개한 뒤에도 홈페이지를 직접 운영했어요.",
    ],
    related: {
      label: "홈페이지 개발·운영 사례 보기",
      href: "/portfolio",
    },
  },
  {
    id: "extend-existing-code",
    question: "krdscn/ui에서 그대로 쓴 것과 새로 만든 것은 뭐예요?",
    answer: [
      "모달은 shadcn/ui와 Radix의 키보드 동작을 살렸어요. 모달을 닫으면 초점이 제자리로 돌아오는 건 그대로 두고, 별도 래퍼에서 KRDS의 색과 크기만 입혔어요. 버튼은 크기 규칙부터 달라서 직접 만들었어요.",
      "폼에서는 오류 신호를 하나로 묶었어요. 오류 문구를 넘기면 화면 낭독기가 읽을 수 있도록 입력창과 문구가 연결되고, 빨간 테두리도 같은 aria-invalid 상태를 따라 바뀌어요.",
    ],
    related: {
      label: "폼 접근성 설계 읽기",
      href: "/blog/krdscn-ui-a11y-story",
    },
  },
  {
    id: "rag-streaming",
    question: "채팅 화면을 만들던 일은 어디까지 넓어졌나요?",
    answer: [
      "국회사무처 파일럿에서는 답변이 완성되기 전에 읽을 수 있는 채팅을 처음 다뤘어요. K-water GPT에서는 업무마다 다른 응답을 Vercel AI SDK가 읽을 수 있도록 커스텀 프로바이더를 만들었어요. 백엔드가 바뀌어도 직원은 같은 화면에서 답변을 읽을 수 있었어요.",
      "이후에는 답을 읽고 나서 하는 일까지 화면에 담았어요. 한국지역난방공사에서는 문서 분석·보고서 생성과 지식 관리 화면을 맡았고, 한국가스기술공사에서는 RAG 챗봇, AI 회의록, 에이전트 빌더 화면을 만들었어요.",
    ],
    related: {
      label: "사내 프로젝트 보기",
      href: "#work-projects",
    },
  },
  {
    id: "krdscn-open-source",
    question: "AI를 쓰면서도 직접 정한 기준은 뭐예요?",
    answer: [
      "같은 공공 UI를 팀마다 다시 만들지 않도록, 설치해서 쓰는 라이브러리를 혼자 맡았어요. 개발에는 AI를 활용했지만, 검증된 키보드 동작은 그대로 쓰고 크기 규칙이 다른 버튼은 직접 만들기로 정했어요.",
      "예제와 컴포넌트 목록이 어긋나면 빌드로 확인할 수 있게 했어요. 공식 데모와 만든 화면의 차이는 직접 보고 판단했어요. 그렇게 검증한 UI 43종을 사용 예제와 함께 공개했어요.",
    ],
    related: {
      label: "krdscn/ui를 만든 이유 읽기",
      href: "/blog/krdscn-ui-why",
    },
  },
  {
    id: "visual-verification",
    question: "화면이 같은지 픽셀로 비교했나요?",
    answer: [
      "처음엔 그렇게 해 보려 했어요. 그런데 KRDS 공식 데모와 제가 만든 페이지는 여백과 배율이 달라요. 같은 컴포넌트도 픽셀만 비교하면 다르게 나왔어요.",
      "팝업을 열거나 달력을 펼쳐서 같은 상태를 캡처하는 일은 Playwright에 맡겼어요. 두 화면은 직접 나란히 보고, 체크박스 라벨이 어긋난 곳을 찾아 고쳤어요.",
    ],
    related: {
      label: "시각 검증 과정 읽기",
      href: "/blog/krdscn-ui-proving",
    },
  },
]
