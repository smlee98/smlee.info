import type { User } from "@/features/portfolio/types/user"

export const HOME_INTRO = `답변을 읽다가 근거가 궁금하면, 그 자리에서 원문을 열 수 있어야 해요. K-water GPT에서 채팅 화면과 문서 뷰어를 연결한 이유예요.

그리드원에서 반복 업무를 자동화하는 일로 시작했어요. 자동화 작업의 상태를 확인하는 운영 화면을 만들고, 문서를 분석하거나 회의록을 정리하는 AI 도구까지 맡았어요.

회사 홈페이지는 공개한 뒤에도 직접 운영했어요. 방문자는 필요한 자료를 찾고, 담당자는 개발자에게 부탁하지 않고 새 소식을 올릴 수 있게 만들었어요.

**좋은 기본값은 배려를 노력에서 구조로 바꾼다.** 키보드로 버튼을 누르고, 화면 낭독기로 오류를 듣는 일은 어느 화면에서든 가능해야 해요. 그래서 팀마다 처음부터 구현할 필요 없도록 대한민국 정부 디자인 시스템(KRDS)의 UI 43종을 [krdscn/ui](https://krdscn-ui.smlee.info)로 공개했어요.
`

export const USER: User = {
  firstName: "승민",
  lastName: "이",
  displayName: "이승민",
  username: "smlee98",
  bio: "복잡한 업무를 쓰기 쉬운 화면으로 옮기는 프론트엔드 엔지니어예요.",
  flipSentences: [
    "Frontend Engineer.",
    "답변과 근거를 잇는 화면을 만들어요.",
    "그리드원 홈페이지를 만들고 운영했어요.",
    "여러 팀이 함께 쓸 UI를 설계해요.",
  ],
  address: "대전, 대한민국",
  phoneNumberB64: "KzgyMTA5NDA1ODM3NQ==", // E.164 format, base64 encoded
  emailB64: "c21sZWU5OEBrYWthby5jb20=", // base64 encoded
  website: "https://smlee.info",
  jobTitle: "Frontend Engineer",
  jobs: [],
  about: `그리드원에서 6년 넘게 기업과 공공기관의 일을 돕는 서비스를 개발했어요. 반복 업무를 자동화하는 RPA 개발로 시작했고, 사내 멘토·멘티 제도를 계기로 웹을 배웠어요. 농협은행과 교보생명에서는 담당자가 자동화 작업의 상태와 일정을 확인하는 포털을 퍼블리싱했어요.

국회사무처 파일럿에서는 답변이 만들어지는 대로 읽는 채팅을 처음 다뤘어요. 사내 Automation Portal을 거쳐 K-water GPT에서는 직원이 답변을 읽다가 HWP·PDF 원문을 열어볼 수 있게 했어요. 한국지역난방공사에서는 문서 분석과 보고서 생성 도구, 지식 DB와 프롬프트 관리 화면을 만들었어요. 한국가스기술공사에서는 팀의 공통 디자인 시스템으로 RAG 챗봇, AI 회의록, 비주얼 에이전트 빌더 화면을 개발했어요.

그리드원 공식 홈페이지는 개발과 공개 이후 운영까지 맡았어요. 방문자가 솔루션과 자료를 찾거나 문의하는 화면, 담당자가 코드 수정 없이 공지와 자료를 올리는 화면을 함께 만들었어요.

사내 프로젝트마다 반복되는 UI는 공통 컴포넌트와 디자인 토큰으로 정리했어요. 개인 프로젝트 [krdscn/ui](https://krdscn-ui.smlee.info)는 설계부터 공개까지 혼자 맡았어요. 개발에 AI를 활용하되, 키보드 조작과 폼 오류 안내처럼 지켜야 할 접근성 기준은 직접 정하고 검증했어요. 그 기준으로 설치 가능한 UI 항목 43종을 공개했어요.

좋은 기본값은 배려를 노력에서 구조로 바꾼다.
`,
  avatar: "https://github.com/smlee98.png",
  avatarVariants: {
    lightOff: "https://github.com/smlee98.png",
    lightOn: "https://github.com/smlee98.png",
    darkOff: "https://github.com/smlee98.png",
    darkOn: "https://github.com/smlee98.png",
  },
  ogImage:
    "/og/simple?title=%EC%9D%B4%EC%8A%B9%EB%AF%BC%20%E2%80%94%20Frontend%20Engineer&description=%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%8B%9C%EC%8A%A4%ED%85%9C%EB%B6%80%ED%84%B0%20%EC%A0%91%EA%B7%BC%EC%84%B1%EA%B9%8C%EC%A7%80",
  timeZone: "Asia/Seoul",
  keywords: [
    "이승민",
    "smlee",
    "smlee98",
    "seungmin lee",
    "이승민 개발자",
    "프론트엔드 개발자",
    "frontend engineer",
    "디자인 시스템",
    "design system",
    "UX 엔지니어",
  ],
  dateCreated: "2026-07-10", // YYYY-MM-DD
}
