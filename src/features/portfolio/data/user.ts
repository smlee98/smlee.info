import type { User } from "@/features/portfolio/types/user"

export const HOME_INTRO = `업무를 처리하는 사람과 서비스를 운영하는 사람에게 필요한 화면을 만드는 프론트엔드 엔지니어예요.

그리드원에서 반복 업무를 자동화하는 RPA를 개발했어요. 사내 멘토·멘티 제도를 계기로 웹을 배웠고, 농협은행과 교보생명에서는 담당자가 자동화 작업의 상태와 일정을 확인하는 운영 포털을 퍼블리싱했어요.

국회사무처 파일럿에서 스트리밍 채팅을 처음 다뤘고, 사내 Automation Portal 개발을 거쳐 K-water GPT에서는 답변의 근거 문서를 확인하는 뷰어를 만들었어요. 한국지역난방공사에서는 문서 분석·보고서 생성과 지식 관리 화면을 맡았어요. 한국가스기술공사에서는 RAG 챗봇·AI 회의록·비주얼 에이전트 빌더 화면을 한 플랫폼에 구현했어요.

그리드원 공식 홈페이지는 개발부터 공개 이후 운영까지 직접 맡았어요. 방문자가 솔루션과 자료를 찾아 문의할 수 있게 공개 화면을 구성했고, 운영 담당자는 코드 수정 없이 콘텐츠를 편집하고 게시할 수 있게 했어요.

**좋은 기본값은 배려를 노력에서 구조로 바꾼다.** 공공 프로젝트마다 같은 UI를 다시 만들지 않도록 대한민국 정부 디자인 시스템(KRDS)을 [krdscn/ui](https://krdscn-ui.smlee.info)로 옮겼어요. 설계부터 공개까지 혼자 맡고 개발에 AI를 활용했어요. 접근성 기준은 직접 정하고 검증해, 설치 가능한 UI 항목 43종을 공개했어요.
`

export const USER: User = {
  firstName: "승민",
  lastName: "이",
  displayName: "이승민",
  username: "smlee98",
  bio: "업무용 웹을 설계하고, 서비스 개발부터 운영까지 맡은 프론트엔드 엔지니어예요.",
  flipSentences: [
    "Frontend Engineer.",
    "디자인 시스템을 설계하고 만들어요.",
    "만든 서비스를 직접 운영했어요.",
    "복잡한 업무를 쓰기 쉬운 화면으로 옮겨요.",
  ],
  address: "대전, 대한민국",
  phoneNumberB64: "KzgyMTA5NDA1ODM3NQ==", // E.164 format, base64 encoded
  emailB64: "c21sZWU5OEBrYWthby5jb20=", // base64 encoded
  website: "https://smlee.info",
  jobTitle: "Frontend Engineer",
  jobs: [],
  about: `그리드원에서 6년 넘게 기업과 공공기관을 위한 업무 자동화와 웹 서비스를 개발했어요. RPA 개발로 시작해 사내 멘토·멘티 제도를 계기로 웹을 배웠고, 농협은행과 교보생명의 RPA 운영 포털을 퍼블리싱했어요.

국회사무처 파일럿에서 스트리밍 채팅을 다루기 시작했고, 사내 Automation Portal 개발에 참여했어요. K-water GPT에서는 응답 스트림과 HWP·PDF 뷰어를 구현해 직원이 답변과 근거 문서를 확인할 수 있게 했어요. 한국지역난방공사에서는 문서 분석·보고서 생성과 지식 DB·프롬프트 관리 화면을 만들었어요. 한국가스기술공사에서는 팀의 공통 디자인 시스템을 사용해 RAG 챗봇·AI 회의록·비주얼 에이전트 빌더 화면을 개발했어요.

그리드원 공식 홈페이지는 개발과 공개 이후 운영을 직접 맡았어요. 방문자용 솔루션 소개·자료실·문의 화면과, 담당자가 개발자에게 수정 요청을 하지 않고도 콘텐츠를 편집하고 게시할 수 있는 운영 화면을 함께 만들었어요.

사내 디자인 시스템에서는 공통 컴포넌트와 디자인 토큰을 설계했어요. 개인 프로젝트 [krdscn/ui](https://krdscn-ui.smlee.info)는 설계부터 공개까지 혼자 맡았어요. AI를 개발에 활용하되 키보드 조작과 폼 오류 안내 같은 접근성 기준은 직접 정하고 검증해, 설치 가능한 UI 항목 43종을 공개했어요. 좋은 기본값은 배려를 노력에서 구조로 바꾼다고 믿어요.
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
