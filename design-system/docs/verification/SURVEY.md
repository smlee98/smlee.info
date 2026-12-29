# 공식 Web React 카탈로그 관찰 기록

2026-12-23 · [HeroUI v3.2.9 카탈로그](https://heroui.com/en/docs/react/components) · Free 73 + Pro 75. [Animation](https://heroui.com/en/docs/react/getting-started/animation)은 시간·곡선의 참고점이고 실제 요소의 측정과 구분한다.

## 참조를 다시 확인하는 법

- 저장소 루트에서 `node design-system/scripts/survey.mjs`. 기존 film 워크스페이스의 Playwright를 사용한다. Windows 기본 Edge 이외에는 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`를 지정한다.
- 일부 항목만 다시 볼 때는 `node design-system/scripts/survey.mjs --refresh button accordion file-tree`. `free`, `pro`로 등급 전체를 선택할 수도 있다.
- 저장된 결과만 집계하려면 `node design-system/scripts/survey.mjs --report`. 양 테마 캡처가 모두 있는 항목은 기본 재실행에서 건너뛴다.
- 출력: Git 및 빌드 제외 경로 `.omx/hero/survey/`에 각 항목의 light/dark JPG 및 DOM 실측 JSON. 브라우저 1440×940, 두 작업자, 시스템 테마를 변경한다. 사이트 검색·AI 임베드·로그인·유료 코드 열기·마이크·외부 제출을 하지 않는다.
- Free에서는 공식 문서 본문의 첫 공개 데모, Pro에서는 문서에 이미 마운트된 공개 Preview iframe을 촬영한다. 페이지의 캡션 및 보여주기용 래퍼와 실사용 컨트롤의 실측을 구별한다. JSON은 기본 상태의 너비·높이·여백·폰트·컬러·경계·모서리·그림자와 계산된 CSS transition/animation이다. 공개 예제 스크린샷은 분석용이지 제품 에셋이 아니다.
- JS 애니메이션이 아닌 경우에도 계산된 transition 선언은 실제 완료 시각이나 시각적 비교를 대신하지 않는다. 대조되지 않은 상태, 변형, 접근성, 움직임 및 프로덕션 구현은 별도 게이트다.

## 먼저 확인한 규칙

| 공개 원본                                                                       | 확인한 사실                                                                                                                                                                                                                     | 적용에서 주의할 점                                                  |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [Button](https://heroui.com/en/docs/react/components/button)                    | 기본 'Click me': 89.6×36, 24px radius, px16, gap 8, 14px/500/20px; border/shadow 없음. transform 250ms, 배경·box-shadow 100ms ease-out. 실제 pointerdown 초기 scale 1, 중간 0.972, 안정 0.97. pointerup 이후 약 290ms에 0.9997. | 클릭을 재합성하지 않고 눌림만 표현. 입력 자료가 같은 버튼끼리 비교. |
| [File Tree 공개 데모](https://heroui.pro/docs/react/components/file-tree)       | 실제 320px 트리, 312px 행, 296px 콘텐츠, 14px 방향 표시가 데모 iframe에서 렌더되었고 다크 테마도 공개.                                                                                                                          | 행 크기나 깊이 표시를 전체 문서의 패널 배경과 혼동하지 않는다.      |
| [Audio Player 공개 데모](https://heroui.pro/docs/react/components/audio-player) | 문서에는 기본 데모 iframe이 있고 Compact/Multiple/Short Clip/Error/Disabled 등 변형 목록이 표시된다.                                                                                                                            | 첫 프리뷰 촬영과 오디오·실제 자산 검증을 별도로 기록.               |

## 추가로 관찰한 패널

- [Accordion](https://heroui.com/en/docs/react/components/accordion): 기본 폭 448px, 닫힌 행 52px, 펼친 첫 본문 76px, 화살표 16px. 높이 200ms cubic-bezier(.25,.46,.45,.94), 투명도 200ms ease-out, 방향 표시 전환 250ms.
- [ColorPicker](https://heroui.com/en/docs/react/components/color-picker), [DatePicker](https://heroui.com/en/docs/react/components/date-picker): 열린 패널 radius 20px. 라이트 그림자는 0 2px 8px (6%), 0 −6px 12px (3%), 0 14px 28px (8%)로 구분된다. DatePicker는 연·월·일 분절 편집과 달력 열기 버튼을 제공한다.

## 진행

첫 공개 예제 수집 완료: Free 73/73, Pro 75/75, 라이트·다크 총 296장. 현재 집계와 누락 이유는 `--report`가 디스크의 메타데이터에서 읽는다. Pro Preview는 테마가 로드 시점에만 정해져 어두운 테마 문서를 새로 열고 iframe의 theme를 확인한다.

확인한 자료: `.omx/hero/survey/contact.jpg` (대표 Free 데모 모음), `.omx/hero/survey/contact-pro.jpg` (대표 Pro 데모 모음), `button-press-*.jpg`와 `state-*.jpg` (누르기·아코디언·팝오버·색상·날짜 열림). 캡처 수는 구현본과 대조한 수나 기능·접근성 검증을 끝낸 수가 아니다.

일부 차트는 박스가 먼저 보이고 그래프 SVG가 나중에 마운트되므로 해당 프리뷰는 SVG를 기다린 뒤 다시 촬영한다. 데모의 차트·예제 자산 또는 구현 코드는 제품에 넣지 않는다.
