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
    question: "직접 구현한 기능 중 어떤 로직이 특히 까다로웠나요?",
    answer: [
      "한국수자원공사에서 처음으로 본격적인 RAG 챗봇을 만들었어요. 프론트엔드도 처음부터 개발하는 프로젝트였어요. 완성된 답변을 한 번에 받아 그리는 대신, 생성 중인 답변을 화면에 이어서 보여주는 방식이 당시에는 낯설었어요.",
      "제가 구현한 부분은 RAG 백엔드가 보내는 응답을 Vercel AI SDK가 읽을 수 있는 스트림으로 변환하는 커스텀 프로바이더였어요. 이 변환을 채팅 화면과 분리해서, 업무별 백엔드의 응답도 같은 채팅 UI에서 도착하는 대로 보여줄 수 있게 했어요.",
    ],
    related: {
      label: "사내 프로젝트 보기",
      href: "#work-projects",
    },
  },
  {
    id: "krdscn-open-source",
    question: "krdscn/ui를 오픈소스로 공개한 이유는 무엇인가요?",
    answer: [
      "공공 프로젝트에서 정부 디자인 시스템(KRDS)을 적용할 때 버튼이나 입력창처럼 자주 쓰는 화면 요소를 프로젝트마다 다시 만드는 일이 반복됐어요. 한 프로젝트에서 만든 코드를 다른 곳에 그대로 가져가기 어려웠고요.",
      "그래서 프로젝트 안에서만 쓰는 코드가 아니라 다른 팀도 가져다 쓸 수 있는 컴포넌트로 만들고, 사용 예제와 함께 문서 사이트에 공개했어요. 팀마다 같은 화면을 처음부터 만들기보다, 이미 검증한 동작에서 출발할 수 있게 하는 게 목적이었어요.",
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
