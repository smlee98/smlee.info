import type { User } from "@/features/portfolio/types/user"

export const HOME_INTRO = `업무용 웹 서비스와 디자인 시스템을 만드는 프론트엔드 엔지니어예요.

6년 넘게 기업과 공공기관의 웹 서비스를 개발했어요. 반복 업무를 관리하는 RPA 포털부터 문서를 검색하고 답변을 보여주는 생성형 AI 화면까지, 복잡한 업무를 쓰기 쉬운 화면으로 옮겨 왔어요.

**좋은 기본값은 배려를 노력에서 구조로 바꾼다.** 공공 프로젝트마다 같은 화면을 다시 만드는 게 아까워서, 대한민국 정부 디자인 시스템(KRDS)을 코드로 바로 쓸 수 있도록 [krdscn/ui](https://krdscn-ui.smlee.info)를 만들어 공개했어요.

아는 사람은 좋아하는 사람만 못하고, 좋아하는 사람은 즐기는 사람만 못하다고 생각해요. 저는 화면의 작은 차이를 발견하고 하나씩 다듬는 과정이 즐거워요.
`

export const USER: User = {
  firstName: "승민",
  lastName: "이",
  displayName: "이승민",
  username: "smlee98",
  bio: "기업용 웹 서비스와 디자인 시스템을 만드는 프론트엔드 엔지니어예요.",
  flipSentences: [
    "Frontend Engineer.",
    "디자인 시스템을 설계하고 만들어요.",
    "픽셀 하나도 그냥 넘기지 못해요.",
    "복잡한 업무를 쓰기 쉬운 화면으로 옮겨요.",
  ],
  address: "대전, 대한민국",
  phoneNumberB64: "KzgyMTA5NDA1ODM3NQ==", // E.164 format, base64 encoded
  emailB64: "c21sZWU5OEBrYWthby5jb20=", // base64 encoded
  website: "https://smlee.info",
  jobTitle: "Frontend Engineer",
  jobs: [],
  about: `6년 이상 기업과 공공기관의 웹 서비스를 개발한 프론트엔드 엔지니어예요. RPA 운영 포털의 퍼블리싱부터 React·Next.js·TypeScript 기반의 생성형 AI 서비스까지, 업무 화면을 설계하고 구현해 왔어요.

RAG 챗봇의 실시간 스트리밍 채팅, 문서와 지식 데이터를 관리하는 화면, 통계와 관리자 인터페이스를 구현했어요. Figma로 설계한 화면을 코드로 옮겼고, 그리드원 공식 홈페이지의 개발과 운영도 맡았어요.

사내 디자인 시스템의 공통 컴포넌트와 디자인 토큰을 설계했고, 대한민국 정부 디자인 시스템(KRDS)을 코드로 바로 쓸 수 있도록 [krdscn/ui](https://krdscn-ui.smlee.info)를 만들어 공개했어요. 좋은 기본값은 배려를 노력에서 구조로 바꾼다고 믿어요.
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
