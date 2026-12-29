# 컴포넌트 시스템 구현 계획 · 2026-12-23

기준: heroui-shadcn-radix-codex.md 전체 / [공식 React 카탈로그](https://heroui.com/en/docs/react/components) v3.2.9. [진행표](STATUS.md) · [검수 및 인수인계](VERIFICATION.md). Free 73 + Pro 75. 유료 소스나 HeroUI 런타임을 쓰지 않는다. 외부 전송·실제 승인·마이크 접근 없이 로컬 예제로 먼저 확인한다.

[2차 마감 및 검증](FINISH.md) · [모션 관측](../motion/MOTION.md) · [격리 설치](../components/install.md)

## 최신 기준

개발 구조와 사용법은 shadcn/ui와 Radix, 구성과 기능은 HeroUI를 따른다. [후속 계획](NEXT.md)

## 기준선

- Next 16.2.9 App Router / React 19.2.7 / TS 5.8.3 / Tailwind 4.3 / Yarn 4.12 (yarn.lock). components.json은 radix-nova, @/components/ui, @/lib/utils.cn. src/components/ui 35개 파일과 별도 base/ui가 공존한다. 후자는 앱 셸이 쓰는 계열이며 일괄 치환하지 않는다.
- src/app/(app)/(pages)/components/page.tsx → src/features/playground/gallery.tsx는 MDX 12종, 검색과 카드 하단 설정을 제공한다. 기존 미커밋 작업을 기준선으로 유지한다. 상세 MDX, 기존 URL과 설치 명령도 보존. src/scripts/build-registry.mts → registry.json → public/r. 생성물은 직접 수정하지 않는다.
- src/styles/globals.css의 배경·카드·팝오버·링은 역할이 다르다. 앱의 흑백 primary를 무조건 파랑으로 덮지 않는다. Radix UI 1.4, motion, cmdk, date-fns, sonner, react-markdown, react-resizable-panels 등 현재 설치 도구 우선.
- 기존 갤러리 캡처: .omx/hero/before.png. 기존 검사 14 파일 100 테스트 통과. 사용자 파일 원복·자동 커밋 금지.

## 변경된 서비스 기준

기존 12종과 신규 148종을 하나의 목록에 배치. 등급, 외부 원본 링크, 양쪽을 나누는 탭은 노출하지 않는다. 분류·순서는 [공식 전체 목록](https://heroui.com/en/docs/react/components)의 Buttons부터 Voice까지 18개를 한국어로 표시한다. 원본 명칭과 등급은 제작 문서에서만 추적한다.

## 순서와 검수 게이트

1. 공개 카탈로그 이름·링크·등급과 부록 대조. 데모가 열리는 범위만 캡처하고 실제 관찰과 자체 설계를 분리한다.
2. Button/Input/Checkbox/Switch/Tabs/Popover/Modal(Dialog)/Select. SSR, ref, asChild, 키보드, 크기, 진입/이탈, 밝고 어두운 표면, 모션 감소 확인 후 확장한다.
3. Free: 버튼과 폼 → 날짜·선택·색 → 탐색과 오버레이 → 피드백·레이아웃·데이터. Pro: 셀과 입력 → 탐색·데이터 → 차트 → AI·음성. 소스와 데모를 분리한다.
4. /components에서 하나의 검색과 공식 분류, 복사 가능한 예제, 설정, 테마와 모션 검수. 프로필, 한글 다중 선택, 날짜 필터 표, 중첩 패널로 교차 검증. 공개 항목은 shadcn registry:build 및 registry:validate로 재생성/검사한다.
5. yarn check-types, yarn lint, yarn test:run, git diff --check와 실제 브라우저의 클릭/터치/키보드/IME/반응형/포커스 회귀. 저장소 명시 규칙으로 프로덕션 빌드는 실행하지 않는다. 상태표의 미검증 항목은 완료로 세지 않는다.
