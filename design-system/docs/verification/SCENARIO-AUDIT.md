# 화면 예제와 컴포넌트 경로

2026-12-23 · 등록 결과: **목록 167개**. 조사 당시 160개에 독립 카드 9개를 더하고 중복된 숫자 입력 카드 2개를 관련 예제로 옮겼다.

## 현재 전시 구성

2026-12-24 · [컴포넌트·블록](../../../src/features/system/data/showcase.ts) 두 탭에서 컴포넌트 167개와 블록 62개를 공개한다. 템플릿은 직접 주소로 검수한다. 별도 인터랙션 탭 대신 33개 동작을 9개 독립 카드와 기존 컴포넌트의 관련 예제에서 찾을 수 있다. 이전 인터랙션 상세 주소는 해당 예제로 연결한다.

## 기존 화면 예제 경로 10개 (호환 유지)

| 화면 예제         | 현재 경로의 component 값                                                 | 판정과 근거                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 로그인과 회원가입 | [scenario-account](../../../src/features/system/scenarios/account.tsx)         | 조합 유지. Tabs·Input·Checkbox·Card를 이용한 계정 흐름. 비밀번호 표시/숨김은 Input 상세의 조합 예제로 연결하고 새 카드로 세지 않는다.                                                                                      |
| 프로필 수정       | [form](../../../src/features/system/examples/form.tsx)                         | 기존 Form으로 가는 바로가기. Dialog 안에서 입력·공개 여부를 저장하는 동일한 예제다.                                                                                                                                        |
| 프로젝트 대시보드 | [scenario-dashboard](../../../src/features/system/scenarios/dashboard.tsx)     | 조합 유지. Select 하나로 NumberValue·Progress·TrendChip·AreaChart의 데이터가 함께 바뀌는 것이 핵심이다.                                                                                                                    |
| 기간별 작업 내역  | [table](../../../src/features/system/examples/table.tsx)                       | 기존 Table의 바로가기. 별도 테이블 구현이 아니다.                                                                                                                                                                          |
| 칸반 보드         | [kanban](../../../src/features/system/examples/kanban.tsx)                     | 기존 Kanban의 바로가기. 같은 보드를 다시 등록하지 않는다.                                                                                                                                                                  |
| AI 어시스턴트     | [scenario-assistant](../../../src/features/system/scenarios/assistant.tsx)     | 조합 유지. 채팅·도구·승인·음성 입력의 연결이 핵심이다. 중단·재시도·승인을 관리하는 [useAssistantStream](../../../src/components/ui/use-assistant-stream.ts)은 설치 가능한 훅이지만 시각 컴포넌트가 아니므로 사용법에서 안내한다. |
| 모바일 알림 설정  | [scenario-preferences](../../../src/features/system/scenarios/preferences.tsx) | 조합 유지. Drawer 안의 Dialog·RadioGroup·Switch가 임시값과 저장값을 구분한다. 포커스 복귀는 결합 상태로 검증한다.                                                                                                          |
| 저장과 확인       | [scenario-save](../../../src/features/system/scenarios/save.tsx)               | 조합 유지. Tabs·Switch·Select를 엮은 폼이다. 빠른 응답·지연·실패 처리는 Button의 대기 상태 사용 예제로 연결한다.                                                                                                           |
| 로딩과 피드백     | [scenario-feedback](../../../src/features/system/scenarios/feedback.tsx)       | 아래 18개를 비교하는 화면. 개별 카드의 유일한 진입점으로 두지 않는다.                                                                                                                                                      |
| 텍스트와 움직임   | [scenario-motion](../../../src/features/system/scenarios/motion.tsx)           | 아래 16개를 비교하는 화면. 맨 첫 예제가 BottomTab이다.                                                                                                                                                                     |

즉 바로가기 3개, 업무 흐름 5개, 여러 데모를 모은 화면 2개다. 분류를 바꿔도 기존 URL과 설치용 `demo-scenario-*` 7개는 보존한다.

## 등록 순서와 검증

| 순서 | 기존 분류    | 카드 / slug                    | 화면에서 찾을 이름 |
| ---- | ------------ | ------------------------------ | ------------------ |
| 1    | 탐색         | BottomTab / bottom-tab         | 하단 내비게이션    |
| 1    | 피드백       | CheckResult / check-result     | 완료 표시          |
| 1    | 데이터 표시  | FlipCard / flip-card           | 양면 카드          |
| 2    | 타이포그래피 | TextTyping / text-typing       | 한글 타이핑        |
| 2    | 타이포그래피 | TextReveal / text-reveal       | 문구 등장          |
| 2    | AI           | StreamingText / streaming-text | 점진적 응답        |
| 3    | 탐색         | ScrollHeader / scroll-header   | 스크롤 고정 제목   |
| 3    | 유틸리티     | ScrollReveal / scroll-reveal   | 스크롤 등장        |
| 3    | 데이터 표시  | Marquee / marquee              | 흐르는 목록        |

- 기존 구현을 재사용하고 설치 명령과 코드는 실제 모듈을 기준으로 제공한다. 독립 카드 9개와 통합 예제 20개는 [관련 예제 검사](../../tests/showcase/related-samples.browser.mjs)로 상세 이동, 지연 로딩, 소스와 복사 동작을 확인한다.
- NumberRoll의 수량 변경(NumberStepper), NumberValue의 예산 입력(NumberField)은 원래 주소와 설치 경로를 유지한다. 목록에는 두 상위 카드만 표시한다.
- [원본 148개](../components/REFERENCE.md), 기존 문서 12개, 신규 9개의 직접 경로를 목록 개수와 분리해 검증한다. 홈의 6개는 그대로다. [검수 결과](../components/SHOWCASE.md)를 참고한다.
