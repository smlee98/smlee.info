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
    question: "직접 운영할 홈페이지를 만들 때 무엇을 다르게 봤나요?",
    answer: [
      "그리드원 공식 홈페이지는 고객이 솔루션을 알아보고 자료를 찾거나 문의하는 곳인 동시에, 운영 담당자가 공지와 자료를 계속 관리하는 도구이기도 했어요. 공개 화면만 만들면 두 번째 일은 여전히 개발자에게 돌아와요.",
      "그래서 Next.js로 방문자 화면을 개발하면서 운영자용 에디터와 게시판도 만들었어요. 담당자가 간단한 수정이나 게시를 직접 할 수 있도록 했고, 공개 이후에는 홈페이지 운영도 맡았어요.",
    ],
    related: {
      label: "홈페이지 개발·운영 사례 보기",
      href: "/portfolio",
    },
  },
  {
    id: "extend-existing-code",
    question: "기존 코드를 분석해 기능을 확장한 사례가 있나요?",
    answer: [
      "krdscn/ui의 모달은 shadcn/ui와 Radix가 제공하는 키보드 조작과 초점 복귀를 유지하고, 별도 래퍼에서 KRDS의 색과 크기를 입혔어요. 반대로 버튼은 치수 체계 자체가 달라 기존 스타일을 덮어쓰기보다 직접 만드는 쪽을 택했어요.",
      "폼이 오류를 표시할 때 빨간 테두리와 화면 낭독기용 오류 상태를 따로 관리하면 둘 중 하나를 빠뜨릴 수 있어요. 오류 문구를 넘기면 입력창과 문구가 연결되고, 테두리도 같은 aria-invalid 상태를 따라 바뀌도록 만들었어요.",
    ],
    related: {
      label: "폼 접근성 설계 읽기",
      href: "/blog/krdscn-ui-a11y-story",
    },
  },
  {
    id: "rag-streaming",
    question:
      "파일럿의 채팅 화면에서 업무용 AI 플랫폼까지, 맡은 일이 어떻게 넓어졌나요?",
    answer: [
      "국회사무처 파일럿에서는 답변을 생성되는 대로 보여주는 채팅 화면을 경험했어요. K-water GPT에서는 업무별 백엔드 응답을 Vercel AI SDK가 읽을 수 있는 형태로 바꾸는 커스텀 프로바이더를 직접 구현했어요. 변환과 화면을 분리하니, 백엔드가 달라도 직원은 같은 채팅 화면에서 답변을 읽을 수 있었어요.",
      "한국지역난방공사에서는 문서 분석·보고서 생성과 지식 관리 화면까지 맡았고, 한국가스기술공사에서는 RAG 챗봇과 AI 회의록, 에이전트 빌더 화면을 개발했어요. 답변을 보여주는 일에서 시작해 직원이 AI로 다음 업무를 수행하는 화면까지 맡게 된 셈이에요.",
    ],
    related: {
      label: "사내 프로젝트 보기",
      href: "#work-projects",
    },
  },
  {
    id: "krdscn-open-source",
    question: "AI를 적극 활용한 krdscn/ui에서 무엇을 직접 결정했나요?",
    answer: [
      "팀마다 같은 공공 UI를 다시 만들지 않도록, 설치해서 쓰는 라이브러리를 혼자 이끌었어요. AI를 개발에 적극 활용하면서도 모달의 키보드 동작처럼 검증된 것은 그대로 쓰고, KRDS와 치수 체계가 다른 버튼은 별도로 만들기로 직접 정했어요.",
      "예제와 컴포넌트 목록이 어긋나면 빌드에서 드러나도록 했고, 공식 데모와 구현 화면의 차이는 직접 판단했어요. 그 기준으로 검증한 UI 43종을 사용 예제와 함께 공개했어요.",
    ],
    related: {
      label: "krdscn/ui를 만든 이유 읽기",
      href: "/blog/krdscn-ui-why",
    },
  },
  {
    id: "visual-verification",
    question: "만든 화면이 기준에 맞는지 어떻게 검증하나요?",
    answer: [
      "KRDS 공식 데모와 제가 만든 화면을 처음에는 픽셀 단위로 비교하려 했어요. 하지만 페이지의 여백과 배율이 달라서, 컴포넌트가 같아도 차이로 잡혔어요.",
      "그래서 팝업이나 달력을 열고 두 화면을 나란히 캡처하는 일은 Playwright에 맡겼어요. 비교와 판단은 직접 했고, 그 과정에서 눈에 잘 띄지 않던 체크박스 라벨 정렬 차이를 발견해 고쳤어요.",
    ],
    related: {
      label: "시각 검증 과정 읽기",
      href: "/blog/krdscn-ui-proving",
    },
  },
]
