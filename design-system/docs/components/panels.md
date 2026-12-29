# 탐색·오버레이·Pro 데이터 표시

범위: Free 15 (Tabs, Modal=Dialog, Popover 및 탐색/오버레이/Dropdown), Pro 27 (탐색 7, EmojiPicker, Resizable, 데이터 표시 18). 총 42 예제: src/features/system/examples/{공식 slug}.tsx. HeroUI 코드나 유료 자산 없이 구현했다.

## 대표 비교

| 공식 데모 | 실제 측정 | 구현과 확인 |
|---|---|---|
| [Tabs](https://heroui.com/en/docs/react/components/tabs) | 리스트 40px, 4px 내부 여백, 20px 외곽, 각 트리거 32px·좌우 16px, 흰 pill의 약한 링/그림자와 250ms 이동 | Radix 활성 탭과 폭/좌표를 ResizeObserver·MutationObserver로 갱신, 250ms 표시기. line/세로/RTL 축도 지원. 초기 위치 없이 슬라이드하지 않는다. 데스크톱에서 오른쪽 키 선택과 표시기 폭 확인. |
| [Popover](https://heroui.com/en/docs/react/components/popover) | 256px 표면·24px 반경·16px 패딩·3단 그림자. 안내의 200ms 예시와 달리 실제 진입 150ms, 0.90 출발 | Radix transform-origin, 충돌 계산과 별도 scale. 스크린샷의 표면과 형상을 비교, 실제 150ms 및 Escape 닫힘/포커스 복귀 확인. |
| [Modal](https://heroui.com/en/docs/react/components/modal) | 대표 사용 예제 360px, 반경·패딩 24px, 검정 scrim 50%(다크 60%). 패널 250ms 1.05→1, scrim 150ms | 기존 shadcn named export/asChild 보존. opaque/blur/transparent. 대표 프로필 360px. Edge에서 표면·scrim, Escape/포커스 복귀, 250ms를 확인. CTA 크기와 닫기 affordance를 비교 후 개선. |

원본·구현 캡처는 .omx/hero/{ref-tabs,open-popover,open-modal,local-tabs,local-popover,local-modal}.png. 서로 다른 서비스 카피/글꼴을 사용하므로 픽셀 일치로 기록하지 않는다. 공개 문서 24건 접근/통제 버튼 조사: .omx/hero/panels-references.json. Pro 데이터 표시 18개 접근 시도: .omx/hero/panels-data-references.json. 12개 문서 H1을 첫 자동 요청 시간 안에 읽지 못했다. 공개 유료 컴포넌트 샘플의 광고·설치 페이지는 실제 인터랙션 비교 완료로 보지 않는다.

공개 프리뷰 프레임을 다시 열어 [DataGrid](https://heroui.pro/docs/react/demos/data-grid-default?theme=light)와 [Kanban](https://heroui.pro/docs/react/demos/kanban-default?theme=light)을 실제 렌더링했다. DataGrid 데모 헤더 36px/본문 전형 65px, 1400px 이상 거래 표, Kanban 데모 헤더 44px/열 본문 모서리 20px/내부 스크롤 모서리 12px를 관찰했다. 목록 카드는 더 짧은 데이터의 압축 모드로 설계했다. 실제 Pro 기능과 스타일의 전체 일치로 세지 않는다. 비교 캡처: .omx/hero/direct-pro-{data-grid,kanban}.png.

## 구현과 남은 검수

- Accordion / DisclosureGroup: 실제 콘텐츠 높이와 200ms 전개, 열린 상태/회전은 Radix. Disclosure는 기존 Collapsible 합성. Breadcrumb, Link, Pagination은 실제 링크와 현재 상태 제공.
- AlertDialog/Drawer/Sheet/Dropdown/Toast/Tooltip: 실제 메뉴·패널·알림, sheet API 유지. 스냅형 Drawer는 터치 핸들과 Arrow Up/Down, 본문 스크롤 분리, 중첩 Dialog 예제 제공. 하향 스와이프 닫기, 모든 방향 스냅, 모바일 가상 키보드, 알림 일시 정지/여러 건 비교는 미검증.
- Pro Command, ContextMenu, Navbar, Sidebar, AppLayout, Segment, Stepper, EmojiPicker, Resizable: 기존 접근 가능한 Radix/cmdk/Resizable 또는 로컬 합성. EmojiPicker는 범주·검색·선택 API, 작은 내장 데이터 예시. AppLayout/Nav는 서비스 조합 예제이며 원본 Pro 전 기능 일치를 의미하지 않는다.
- Pro 데이터 표시: display.tsx/interactive-display.tsx. 날짜 그룹, 스와이프 캐러셀, 선택/비우기/복구/정렬/편집, 자릿수 수치·추세, 파일트리 방향키, 선택 가능한 상호작용, 상태별 위젯 등 로컬 데이터로 동작한다. DataGrid는 항목 편집·정렬·선택·방향키·열 너비를 갖췄다. 가상화/대규모 페이지 연계는 후속. Kanban은 키보드에 노출된 버튼과 드롭으로 열·순서를 바꾼다. 지도는 normalized marker와 대체 선택 목록·확대, 임의 배경 어댑터를 지원하지만 타일 연동/지도 SDK 검증은 하지 않았다.
- 접근성 실증은 Edge 키보드·터치 테스트 범위에 한한다. 실제 스크린 리더, iOS 소프트 키보드, 공개 Pro 시각/모션 일괄 비교, 각 변형/RTL/2배 확대 전체 검수는 남아 있다.
- 브라우저 회귀: `node design-system/tests/components/ui-panels.browser.mjs` (로컬 `yarn dev -p 3174` 실행 중; FILM_BASE_URL/CHROME_PATH로 재지정). 최신 실행에서 Chromium 390px·다크·동작 줄이기·터치 환경, 42개 흐름 모두 통과하고 페이지 오류 없음. 통과 항목은 Tabs, Popover, Modal, Accordion, Sheet, AlertDialog, Toast, EmojiPicker, DataGrid, FileTree, Map, Kanban, Breadcrumbs, Disclosure, DisclosureGroup, Link, Pagination, Drawer, Dropdown, Tooltip, AppLayout, Command, ContextMenu, Navbar, Segment, Sidebar, Stepper, Resizable, ActionBar, Agenda, Carousel, EmptyState, FloatingTOC, HoloCard, HoverCard, ItemCard, ItemCardGroup, KPI, KPIGroup, ListView, Timeline, Widget. Sheet 높이 키보드·포인터 조작과 중첩 Dialog Escape/포커스 복귀, Kanban 같은 열 드롭/키보드 순서·열 간 이동, DataGrid 방향키·열 너비·편집을 포함한다. 네이티브 실제 단말 실증은 아니다.

## 데이터 표시 추가 개선

- **DataGrid**: `sortStatus` 문자열과 표시용 React 노드 분리, Shift 또는 다중 정렬 토글로 여러 정렬 기준과 순서 유지. 정렬은 locale aware/numeric이며 전체 데이터에 선행 적용하고 `pageSize`로 DOM에 보이는 행만 남긴다. 데모는 27행, 페이지 당 3행. 현재 페이지 전체 선택과 부분 상태, 페이지 사이 선택 유지, 그리드 방향키·Home/End, 기존 포인터·키보드 열 너비 조절, Escape 취소와 포커스 복귀, IME 조합 Enter를 검증했다. 서버 페이지·가상화·핀 고정·행 펼치기는 아직 제공하지 않는다.
- **Kanban**: 드래그 대상 열 또는 삽입 위치 표시, HTML 드래그 미리보기, `onMove(task,beforeId?)`로 위치까지 전달. 기존 `onChange`·`onReorder` 유지. 키보드가 닿는 순서/열 이동, 결과 공지 및 이동 후 포커스, 개수와 상태 라벨. 브라우저의 실제 drop 이벤트와 버튼 이동은 확인했다. 터치 드래그는 아직 네이티브 실증되지 않았으며 터치 버튼이 대체 수단이다.
- **Agenda**: 기존 날짜별 목록에 `day`·`onDayChange`·`locale`를 선택적으로 추가했다. 직접 날짜 입력과 하루씩 양방향, 빈 날짜, 종일 기준 날짜 키(현지 시간대와 무관한 YYYY-MM-DD)와 앱이 표시할 시간 문구를 지원한다. 일정 시간대 변환 및 반복 규칙은 호출 앱에서 처리한다.
- **Carousel**: 포인터 캡처 및 취소, 스와이프·전후 버튼·선택 썸네일. Reduce Motion에서는 드래그 이동 연출 없이 최종 선택만 한다. 자동 재생은 추가하지 않았다.
- **PointMap**: `viewport`·`onViewportChange`·`renderMap`으로 외부 표면을 연결하는 normalized 좌표 계약; 로컬 벡터 데모, 확대/축소/포인터·방향키 이동, Home 복원 및 지도 밖에서도 사용할 수 있는 장소 목록. 실제 타일 서버, 위도/경도 변환·지오코딩은 예제의 범위 밖이다.

추가 개선 이후 42개 Edge 회귀가 다시 통과했다. 390px 캡처 `.omx/hero/polish-{data-grid,kanban,agenda,carousel,map}.png` 를 열어 보고, 보드 3개 열이 좁은 화면에서 더 잘 보이도록 최소 너비를 조정했다.

## 팝업·패널 모션 추가 개선

- DropdownMenu·ContextMenu·Tooltip·HoverCard는 `floating-panels.css`에서 실제 Radix `data-state`와 충돌 해결 후 `data-side`를 읽는다. 위치 래퍼가 아니라 표면만 이동·확대하며 origin은 각 primitive 값이다. 표준 진입 150ms, 이탈 100ms. 메뉴와 카드의 깊이는 `--ui-shadow-overlay`로 정리했다. 키보드 포커스, Escape, 서브메뉴 API를 유지한다.
- Sheet 네 방향의 진입 250ms·이탈 150ms·스크림 150ms. Drawer 최저 스냅은 충분한 길이 또는 속도로 아래로 내려 닫으며, 중간 스냅에서는 한 단계씩 내려간다. 포인터 취소·캡처 손실 시 이전 높이로 복귀한다. `dismissible={false}`는 스와이프 닫기만 끈다. Radix의 제어/비제어 open 상태와 포커스 처리를 그대로 사용한다.
- Sonner는 요청된 테마가 없으면 현재 해석된 테마를 사용한다. 각 호출부 `theme`, `style`, `toastOptions`을 덮어쓰지 않고 토큰 기본값을 합성한다. 동작 줄이기에서는 이동 전환을 끈다. 브라우저에서 대표 애니메이션 이름·시간과 390px 형태를 확인했다. 캡처: `.omx/hero/premium-{dropdown,drawer,sheet}.png`.
- 최신 검증: 타입 검사, 변경 파일 ESLint, Chromium 42개 갤러리 시나리오 통과. 최저 스냅의 실제 포인터 드래그 닫기와 트리거 포커스, 모션 허용 모드에서 메뉴/패널의 CSS 애니메이션 이름·이탈 마운트 정리, 모션 감소 모드 재검증 포함.

## Agenda 주간 보기

공식 주간 그리드와 기존 좁은 목록 비교(.omx/hero/pairs/light-96.jpg) 후, 데스크톱 기본 데모를 월요일 시작 7열 시간표로 바꿨어요. 34rem 이상 **컴포넌트 폭**에서만 그리드를 쓰므로 좁은 갤러리 카드와 휴대폰은 기존 날짜 목록을 그대로 사용해요. 넓은 화면에서도 목록으로 바꿀 수 있어요. `view="week"`·제어 날짜·콜백을 함께 전달하면, 일정 시작 시각(HH:mm)과 `durationMinutes`를 바탕으로 카드 위치/길이를 계산하고 겹친 구간은 나눠 보여줘요. `tone`은 선택 사항이에요. 직접 날짜 입력은 목록, 이전/다음 주와 날짜 헤더 탐색은 시간표에서 제공해요. 좌우 키는 날짜, 위아래는 주, Home/End는 해당 주의 첫날/마지막 날을 이동해요. 날짜는 UTC로 고정한 달력 키이며 서비스의 일정 시간대 변환·드래그 편집은 별도예요.

검증: `node design-system/tests/components/ui-panels.browser.mjs --agenda`에서 Edge 390px 목록의 날짜 탐색·빈 날짜·직접 입력, 1440px 시간표의 7열·시간·키보드 포커스·주 경계 이동·목록 복귀를 확인했어요. 실제 비교 캡처 `.omx/hero/agenda-week-{1440-light,1440-dark,390-light}.png`에서 두 테마의 읽기 순서와 화면 넘침 여부를 확인했어요.
