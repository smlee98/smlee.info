# 블록 제작 명세

2026-12-24 · [컴포넌트 검수](../components/SHOWCASE.md) · [목록 정의](../../../src/features/system/data/showcase.ts) · [블록 소스](../../../src/features/system/blocks)

**13개 그룹, 블록 62개.** 2-1 레퍼런스 조사와 후보 선정, 2-2 목록·상세 제작, 2-3 대표 6개에 이어 2-4 1차 16개, 2차 18개, 3차 14개, 4차 8개를 구현했다. 62개 모두 블록 탭에서 조작할 수 있다.

## 검토 방법과 공개 범위

- 로컬 서버에서 `/components/blocks`로 들어간다. 검색·분류를 적용하고 카드 안에서 직접 조작한다. 미리보기 아래의 제목이나 설명을 누르면 상세가 열린다. 예: `/components/blocks/analytics`. 기존 `?component=block-analytics` 링크도 지원한다.
- 상단에서 컴포넌트와 블록을 전환하고, 그 아래의 분류 탭으로 목록을 좁힌다. 블록은 사이트 검색과 사이트맵에 포함된다. 템플릿은 탭과 사이트맵에서 제외하고 직접 주소는 검토용으로 유지한다. 이는 접근 제어가 아니다. 기존 `scenario-account`, `scenario-preferences`, `scenario-save`, `form`, `table` 상세 링크는 유지하고 새 목록에서만 제외한다.
- 단일 입력·선택 동작은 **컴포넌트**다. **블록**은 기존 컴포넌트를 조합해 하나의 과업을 마친다. **템플릿**은 여러 과업의 데이터·탐색·페이지 구성을 연결한다. 예: Select → 팀 멤버 관리 → 작업실 관리 화면. 같은 과업의 색상·크기·로딩 상태를 새 블록으로 세지 않는다.

### 반응형 미리보기

- 상세에서는 자동 맞춤, 데스크톱 1024px, 태블릿 768px, 모바일 375px을 선택하거나 슬라이더와 오른쪽 손잡이로 너비를 조절한다. 슬라이더는 방향키·Home·End를 지원한다. 화면보다 넓게 설정하면 미리보기 안에서만 가로로 스크롤한다.
- 확대하거나 너비를 바꿔도 입력 상태는 유지된다. 확대를 닫으면 초점이 원래 버튼으로 돌아온다. 새 창은 `/block-preview/{slug}`에서 독립적으로 시작하며 강조 색상과 동작 줄이기만 전달한다. 별도 미리보기 주소는 사이트맵에서 제외하고 검색 색인을 허용하지 않는다.
- `node design-system/tests/blocks/block-stage.browser.mjs`로 키보드·드래그·초기화·새 창 격리를, `node design-system/tests/blocks/blocks.browser.mjs`로 전체 목록과 62개 상세의 프리셋·확대·복귀를 확인한다.

### 컴포넌트와 오가기

블록 상세의 ‘사용한 컴포넌트’와 컴포넌트 상세의 ‘이 컴포넌트를 사용한 블록’은 동일한 사용 정보를 기준으로 한다. 새 블록을 추가할 때 레지스트리의 `meta.usage`와 실제 가져온 컴포넌트를 비교한다. 표시 이름과 JSX 이름이 다르면 [별칭 목록](../../../src/features/system/data/block-usage.ts)을 확인하고 [양방향 검사](../../../src/features/system/data/block-usage.test.ts)를 실행한다.

## 2-1. 어떤 레퍼런스에서 무엇을 가져왔나

아래 문자는 표의 설계 근거다. 레퍼런스에 동일한 제품이 있다는 뜻은 아니다. 공개 문서·예시를 비교해 **과업과 피드백 방식**을 참고했고 유료 코드나 외부 스타일을 가져오지 않았다.

- **S** · [shadcn/ui 로그인](https://ui.shadcn.com/blocks/login), [대시보드](https://ui.shadcn.com/blocks): 로그인 폼 하나와 차트·표·탐색을 합친 화면을 구분했다. 전체 대시보드 대신 기간·지표를 바꾸는 분석과 팀 권한 관리를 분리하고 각각 설치할 수 있게 했다.
- **R** · [ReUI Blocks](https://reui.io/blocks): 인증, 설정, 통계, 일정, 칸반 등 앱에서 자주 반복되는 과업을 분류하는 데 참고했다. 좌우 반전이나 여백 차이만 있는 변형은 뺐다.
- **H** · [HeroUI 컴포넌트](https://heroui.com/en/docs/react/components): 선택, 입력, 피드백과 오버레이의 기능 범위를 참고한다. 프로젝트의 shadcn 방식 합성 API와 Radix의 초점·키보드 동작을 유지한다.
- **U** · [assistant-ui 예시](https://www.assistant-ui.com/examples): AI 입력부터 제안·승인까지 역할을 구분한다. 메시지 작성과 에이전트 승인 흐름은 별도로 사용 가능해야 한다.
- **E** · [AI Elements Confirmation](https://elements.ai-sdk.dev/components/confirmation): 실행 요청, 승인·거절, 처리 결과를 서로 다른 상태로 보여 준다. 승인과 작업 성공을 같은 사건으로 취급하지 않는다.
- **A** · [Apple 계정 관리](https://developer.apple.com/design/human-interface-guidelines/managing-accounts), **T** · [토스 사용자 경험 가이드](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide.md): 계정 진입과 복구를 짧게 설계하고, 다시 돌리기 어려운 작업은 대상과 결과를 먼저 알려 준다.
- 크기 확대에 의존하지 않고 선택, 눌림, 거부·복귀 같은 상태 전환을 살린다.

## 2-2. 전시와 구현 규칙

1. **실제 크기**: 목록은 분류별 제목과 검색에 맞는 개수를 보여 준다. 같은 분류의 연속된 작은 블록은 둘씩 배치하고, 짝이 없거나 비교할 정보가 많은 블록은 한 행을 쓴다. 필터링해도 DOM과 키보드 탐색 순서를 바꾸지 않는다. 전시 영역이 44rem보다 좁으면 한 열이다. 카드를 일괄 축소하거나 전체에 투명 링크를 덮지 않는다. 캡션만 상세로 연결한다.
2. **시각 위계**: 중립적인 바탕, 표면 하나, 절제된 경계와 그림자를 쓴다. 데이터의 값과 상태, 폼의 라벨과 다음 행동을 우선한다. 강조색과 모션 설정은 상위 전시에서 상속한다. 오류나 선택 상태를 색으로만 알리지 않는다. 인터랙션이 없는 장식용 조작부는 두지 않는다.
3. **상세**: 자동·1024·768·375px은 기기 에뮬레이션이 아니라 실제 컨테이너 폭이다. 작은 창에서 큰 폭을 선택하면 미리보기 안에서만 가로로 이동한다. 폭 전환·크게 보기 전후에 입력값을 유지한다. Esc는 열린 메뉴부터 닫고, 다음 Esc로 확대를 종료한다. 초기화는 현재 예제만 다시 마운트한다.
4. **설치 단위**: [목록 정의](../../../src/features/system/data/showcase.ts)에 이름·한글 제목·검색어·분류·배치·주의사항을 등록한다. [미리보기](../../../src/features/system/preview/block-preview.tsx)에 지연 로더를 연결하고 `src/features/system/blocks/<이름>.tsx`에서 기본 `Example`을 내보낸다. 전시 전용 코드에 의존하지 않는다. [생성기](../../../src/scripts/system-registry.mts)가 `demo-block-<이름>`에 파일·의존성·사용 정보를 연결한다. 설치 명령, 구성 컴포넌트 링크와 복사하는 소스는 같은 레지스트리를 기준으로 삼는다.
   - 카드에는 [공통 스타일](../../../src/styles/primitives.css)의 `studio-block`과 파일 이름에 해당하는 `data-block-preview`를 지정한다. 전시와 설치 예제에서 같은 테두리·그림자·모서리와 컨테이너 쿼리를 사용한다. 기본 여백은 `studio-block-padded`로 적용하고, 표·분할 패널은 내부 영역에서 여백을 조절한다. 강조색 아이콘에는 `studio-block-icon grid`를 사용한다. `demo-block-*`의 직접 의존성인 `studio-primitives`로 함께 설치된다.
5. **안전한 데모**: 예시 데이터와 컴포넌트 내부 상태만 사용한다. 인증·AI 생성·파일 전송·공유·멤버 권한 변경을 실제 서비스에 연결하지 않는다. 실제 도입 시 서버 측 검증과 권한 검사, 저장 실패·중복 요청 처리 및 민감정보 보호는 소비 앱의 책임이다.

## 2-3~2-4. 제작 목록

각 행은 독립적인 완료 조건이다. **검수** 링크는 각 블록의 독립 실행 소스로 연결된다. 표에는 핵심 조합만 적는다. 기본값은 **신규 공통 컴포넌트 없음**이다. 주소 조회, 결제, 음성 권한 등 외부 연결은 우선 로컬 예시와 명시적인 어댑터로 분리한다. 둘 이상의 과업에 같은 기능이 필요할 때만 공통화한다. 차트는 축 글자 비율을 유지하는 `plotWidth`와 원형 차트 선택용 `selectedSlice`·`onSliceSelect`를 선택 속성으로 지원한다.

### 인증 · Authentication (5)

| 번호 | 과업                               | 참고 | 기존 조합                                                 | 조작과 검수 기준                               | 좁은 폭                               | 상태                                                     |
| ---- | ---------------------------------- | ---- | --------------------------------------------------------- | ---------------------------------------------- | ------------------------------------- | -------------------------------------------------------- |
| 1    | 로그인 / Sign In                   | S A  | `Input` `Button`                                          | 이메일·비밀번호 검증 → 오류 초점 → 완료·재입력 | 세로 폼 유지, 예제 정보와 안내 줄바꿈 | [검수](../../../src/features/system/blocks/sign-in.tsx)        |
| 2    | 회원가입 / Sign Up                 | S A  | `Button` `Input` `FieldError` `Checkbox`                  | 동의 항목을 구분하고 오류 수정 후 가입         | 필수·선택 동의를 구분해 세로로 배치   | [검수](../../../src/features/system/blocks/sign-up.tsx)        |
| 3    | 인증 코드 확인 / Verify Code       | S H  | `Button` `InputOTP` `Alert`                               | 붙여넣기·만료·재발송 대기·확인                 | 칸 간격을 줄이고 남은 시간은 별도 행  | [검수](../../../src/features/system/blocks/verify-code.tsx)    |
| 4    | 비밀번호 재설정 / Reset Password   | S A  | `Button` `Input` `FieldError` `Meter`                     | 요청 → 새 비밀번호 일치 확인 → 재로그인        | 조건과 일치 여부를 입력 아래 표시     | [검수](../../../src/features/system/blocks/reset-password.tsx) |
| 5    | 세션 재인증 / Session Verification | A H  | `TextArea` `Modal` `Button` `Avatar` `Input` `FieldError` | 작업 보존 → 본인 확인·취소 → 원래 위치 복귀    | 초안 위에 확인창, 취소 동작 유지      | [검수](../../../src/features/system/blocks/reauth.tsx)         |

### 시작하기 · Onboarding (4)

| 번호 | 과업                              | 참고 | 기존 조합                                              | 조작과 검수 기준                              | 좁은 폭                              | 상태                                                       |
| ---- | --------------------------------- | ---- | ------------------------------------------------------ | --------------------------------------------- | ------------------------------------ | ---------------------------------------------------------- |
| 6    | 작업실 만들기 / Create Workspace  | R H  | `Stepper` `Button` `Label` `Input` `Select`            | 이름·주소 입력 → 중복 처리 → 생성             | 현재 단계 중심으로 표시              | [검수](../../../src/features/system/blocks/create-workspace.tsx) |
| 7    | 팀 초대 / Team Invitations        | R S  | `Label` `Input` `Button` `TagGroup` `Select`           | 중복 주소 제거 → 역할 지정 → 부분 실패 재전송 | 입력과 추가를 한 줄로, 주소는 줄바꿈 | [검수](../../../src/features/system/blocks/invite-team.tsx)      |
| 8    | 관심 주제 선택 / Topic Selection  | R H  | `Checkbox` `Button` `Badge`                            | 복수 선택·해제·건너뛰기 후 요약               | 아이콘을 숨기고 주제 두 열 유지      | [검수](../../../src/features/system/blocks/interests.tsx)        |
| 9    | 시작 체크리스트 / Getting Started | R H  | `Disclosure` `ProgressBar` `Checkbox` `Badge` `Button` | 항목 완료·되돌리기·목록 접기                  | 완료 배지 대신 체크 상태와 개수 표시 | [검수](../../../src/features/system/blocks/checklist.tsx)        |

### 프로필 · Profile (4)

| 번호 | 과업                                  | 참고 | 기존 조합                                                    | 조작과 검수 기준                            | 좁은 폭                             | 상태                                                     |
| ---- | ------------------------------------- | ---- | ------------------------------------------------------------ | ------------------------------------------- | ----------------------------------- | -------------------------------------------------------- |
| 10   | 프로필 편집 / Edit Profile            | R H  | `Avatar` `Input` `TextArea` `Button`                         | 인라인 수정 → 미저장 표시 → 저장·취소       | 저장과 취소를 입력 아래로           | [검수](../../../src/features/system/blocks/edit-profile.tsx)   |
| 11   | 프로필 사진 변경 / Profile Photo      | R H  | `Avatar` `Slider` `DropZone` `Button`                        | 선택 → 크기 조절 → 적용·제거                | 사진·크기 조절·업로드를 한 열로     | [검수](../../../src/features/system/blocks/profile-photo.tsx)  |
| 12   | 공개 프로필 미리보기 / Public Profile | R H  | `Badge` `Switch` `Avatar`                                    | 항목별 공개 범위 전환과 결과 비교           | 공개 항목 아래에 결과 배치          | [검수](../../../src/features/system/blocks/public-profile.tsx) |
| 13   | 연락처 관리 / Contact Methods         | R A  | `Button` `Badge` `Dropdown` `Input` `InputOTP` `AlertDialog` | 새 이메일 검증 → 기본 지정 → 기존 주소 삭제 | 장식 아이콘을 숨기고 주소 영역 확보 | [검수](../../../src/features/system/blocks/contacts.tsx)       |

### 설정 · Settings (5)

| 번호 | 과업                              | 참고 | 기존 조합                                       | 조작과 검수 기준                                   | 좁은 폭                                  | 상태                                                       |
| ---- | --------------------------------- | ---- | ----------------------------------------------- | -------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| 14   | 알림 설정 / Notification Settings | R H  | `Tabs` `Switch` `Button`                        | 채널별 임시값을 유지하고 저장·취소, 오류 시 재시도 | 라벨 설명을 접지 않고 스위치 우측 고정   | [검수](../../../src/features/system/blocks/notifications.tsx)    |
| 15   | 화면 설정 / Appearance            | R H  | `Button` `Segment` `ColorSwatchPicker` `Switch` | 테마·강조 색·동작 설정 미리보기와 초기화           | 화면 모드 아이콘을 숨기고 문구 유지      | [검수](../../../src/features/system/blocks/appearance.tsx)       |
| 16   | 로그인한 기기 / Active Sessions   | R A  | `AlertDialog` `Button`                          | 현재 기기 표시·다른 세션 종료·실패 복구            | 기기 아이콘 대신 기기명과 최근 접속 유지 | [검수](../../../src/features/system/blocks/devices.tsx)          |
| 17   | 연동 서비스 / Connected Services  | R H  | `AlertDialog` `Button`                          | 권한 확인 → 연결·해제 → 오류 시 재시도             | 연결 상태와 권한 버튼을 한 영역에 표시   | [검수](../../../src/features/system/blocks/integrations.tsx)     |
| 18   | 작업실 삭제 / Delete Workspace    | R T  | `Button` `AlertDialog` `Input`                  | 영향 범위 확인 → 이름 일치 시 삭제·취소            | 멤버·문서 수 두 열과 확인창의 세로 버튼  | [검수](../../../src/features/system/blocks/delete-workspace.tsx) |

### 탐색 · Navigation (5)

| 번호 | 과업                                  | 참고 | 기존 조합                                    | 조작과 검수 기준                      | 좁은 폭                                    | 상태                                                         |
| ---- | ------------------------------------- | ---- | -------------------------------------------- | ------------------------------------- | ------------------------------------------ | ------------------------------------------------------------ |
| 19   | 접이식 사이드바 / Collapsible Sidebar | S R  | `Button` `Tooltip` `Sidebar` `Drawer`        | 그룹 접기·이동·선택 위치 유지         | 메뉴를 서랍으로 전환하고 닫은 뒤 초점 복귀 | [검수](../../../src/features/system/blocks/sidebar.tsx)            |
| 20   | 작업실 전환 / Workspace Switcher      | S R  | `Popover` `Button` `Input` `ListBox` `Badge` | 현재 작업실 표시·검색·교체·결과 없음  | 검색과 작업실 선택 영역을 폭에 맞춰 배치   | [검수](../../../src/features/system/blocks/workspace-switcher.tsx) |
| 21   | 빠른 명령 / Command Palette           | S H  | `Modal` `Button` `Kbd` `Command`             | 단축키 → 항목 검색 → 키보드 실행·닫기 | 터치로 열기, 단축키 안내 생략              | [검수](../../../src/features/system/blocks/quick-command.tsx)      |
| 22   | 경로 탐색 / Path Navigator            | S H  | `Breadcrumbs` `Dropdown` `Button`            | 상위 경로 선택·중간 경로 펼치기       | 첫 경로와 현재 경로 사이를 메뉴로 접기     | [검수](../../../src/features/system/blocks/breadcrumbs.tsx)        |
| 23   | 섹션 탐색 / Section Navigation        | R H  | `Tabs` `Badge` `Button` `BottomTab`          | 섹션 전환·읽지 않은 수 동기화         | 하단 탭과 읽지 않은 수 표시                | [검수](../../../src/features/system/blocks/section-nav.tsx)        |

### 입력 · Forms (5)

| 번호 | 과업                                   | 참고 | 기존 조합                                           | 조작과 검수 기준                        | 좁은 폭                           | 상태                                                  |
| ---- | -------------------------------------- | ---- | --------------------------------------------------- | --------------------------------------- | --------------------------------- | ----------------------------------------------------- |
| 24   | 주소 찾기 / Address Lookup             | R H  | `Button` `Input` `ComboBox` `FieldError`            | 예시 주소 검색·수동 입력·상세 주소 검증 | 주소 필드를 세로로 배치           | [검수](../../../src/features/system/blocks/address.tsx)     |
| 25   | 예약 시간 선택 / Booking Slots         | R H  | `Button` `Calendar` `RadioGroup`                    | 날짜 선택 → 빈 시간·마감 구분 → 확정    | 달력 아래에 예약 가능 시간 배치   | [검수](../../../src/features/system/blocks/booking.tsx)     |
| 26   | 파일 제출 / File Submission            | S H  | `DropZone` `Button` `ProgressBar`                   | 형식·용량 확인 → 취소·부분 재시도       | 파일명 줄임, 취소·재전송 유지     | [검수](../../../src/features/system/blocks/file-submit.tsx) |
| 27   | 여러 단계 신청 / Multistep Application | R S  | `Stepper` `ProgressBar` `Button` `Input` `TextArea` | 단계별 검증·뒤로 가기·제출 전 요약 수정 | 현재 단계와 진행률 표시           | [검수](../../../src/features/system/blocks/application.tsx) |
| 28   | 조건 편집기 / Condition Builder        | R H  | `Select` `NumberField` `Button` `Badge`             | 조건 추가·삭제·유효성 확인·적용         | 지표와 비교 기준 아래에 숫자 입력 | [검수](../../../src/features/system/blocks/conditions.tsx)  |

### 데이터 관리 · Data Management (5)

| 번호 | 과업                             | 참고 | 기존 조합                                               | 조작과 검수 기준                                      | 좁은 폭                               | 상태                                                    |
| ---- | -------------------------------- | ---- | ------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------- | ------------------------------------------------------- |
| 29   | 팀 멤버 관리 / Member Management | S R  | `Table` `Avatar` `Checkbox` `Select` `AlertDialog`      | 검색·역할 변경·일괄 내보내기 확인과 취소, 소유자 보호 | 마지막 활동과 아바타를 접고 역할 유지 | [검수](../../../src/features/system/blocks/members.tsx)       |
| 30   | 기록 조회 / Activity Records     | S R  | `Button` `DateRangePicker` `Table` `Badge` `Pagination` | 기간 필터·정렬·페이지 이동·빈 결과 해제               | 부가 정보는 행을 펼쳐 확인            | [검수](../../../src/features/system/blocks/records.tsx)       |
| 31   | 저장한 필터 / Saved Filters      | R H  | `Sheet` `Button` `Checkbox` `Input` `Badge`             | 조건 조합 → 이름 저장·재적용·삭제                     | 조건을 시트에서 수정, 칩은 줄바꿈     | [검수](../../../src/features/system/blocks/saved-filters.tsx) |
| 32   | 데이터 가져오기 / Data Import    | R S  | `Button` `DropZone` `Badge` `Select` `Table` `Input`    | 파일 선택 → 열 매핑 → 잘못된 행 수정                  | 각 열에 라벨을 붙여 세로로 편집       | [검수](../../../src/features/system/blocks/import-data.tsx)   |
| 33   | 변경 이력 / Version History      | R H  | `Select` `Button` `Avatar` `Badge` `Sheet` `Timeline`   | 사용자 필터 → 변경 전후 비교 → 복원 확인              | 이전·현재 버전을 위아래로 비교        | [검수](../../../src/features/system/blocks/history.tsx)       |

### 분석 · Analytics (5)

| 번호 | 과업                           | 참고 | 기존 조합                                              | 조작과 검수 기준                                          | 좁은 폭                                      | 상태                                                  |
| ---- | ------------------------------ | ---- | ------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------- |
| 34   | 활동 분석 / Analytics Overview | S R  | `AreaChart` `NumberValue` `TrendChip` `Select`         | 기간·지표별 집계, 전기 대비 변화와 최고 기록, 키보드 탐색 | 지표 목록을 차트 아래로 이동, 축 글자 유지   | [검수](../../../src/features/system/blocks/analytics.tsx)   |
| 35   | 목표 달성률 / Goal Progress    | R H  | `Popover` `Button` `NumberField` `NumberValue` `Meter` | 목표 수정·초과·진행률 재계산                              | 실적·목표와 달성률을 줄바꿈                  | [검수](../../../src/features/system/blocks/goal.tsx)        |
| 36   | 유입 경로 / Traffic Sources    | R S  | `PieChart` `Button` `NumberValue`                      | 경로 선택 → 기여도와 나머지 합계 확인                     | 경로 목록 한 열, 하단에 합계 비교            | [검수](../../../src/features/system/blocks/acquisition.tsx) |
| 37   | 전환 단계 / Conversion Funnel  | R H  | `Select` `BarChart` `Table`                            | 단계별 전환·이탈 비교, 분모가 0인 경우 구분               | 막대그래프 아래에 단계별 표 표시             | [검수](../../../src/features/system/blocks/funnel.tsx)      |
| 38   | 지표 비교 / Metric Comparison  | S R  | `DateRangePicker` `Button` `NumberValue` `LineChart`   | 두 기간 비교·계열 숨김·누락값 구분                        | 기간별 합계를 위아래로 배치하고 눈금 수 조정 | [검수](../../../src/features/system/blocks/comparison.tsx)  |

### 업무 · Productivity (5)

| 번호 | 과업                         | 참고 | 기존 조합                                                    | 조작과 검수 기준                       | 좁은 폭                             | 상태                                                    |
| ---- | ---------------------------- | ---- | ------------------------------------------------------------ | -------------------------------------- | ----------------------------------- | ------------------------------------------------------- |
| 39   | 오늘의 일정 / Daily Schedule | R H  | `Modal` `Button` `Input` `TimeField` `Agenda`                | 날짜 이동 → 일정 확인·추가 → 충돌 경고 | 날짜 이동과 일정 추가 아이콘을 분리 | [검수](../../../src/features/system/blocks/schedule.tsx)      |
| 40   | 내 할 일 / My Tasks          | R H  | `Switch` `ProgressBar` `Checkbox` `Input` `Button`           | 추가·완료·숨기기·되돌리기              | 진행률 위에서 완료 숨기기 줄바꿈    | [검수](../../../src/features/system/blocks/tasks.tsx)         |
| 41   | 작업 상태 이동 / Task Board  | R H  | `Kanban` `Segment` `Badge` `Dropdown` `Button`               | 열 간 이동·키보드 대안·이전 위치 복원  | 한 단계씩 전환하고 이동 메뉴 유지   | [검수](../../../src/features/system/blocks/task-board.tsx)    |
| 42   | 자료 탐색기 / File Explorer  | S R  | `FileTree` `Breadcrumbs` `Button` `Dropdown` `Modal` `Input` | 폴더 펼치기·이름 수정·중복 처리        | 트리 대신 현재 경로와 하위 목록     | [검수](../../../src/features/system/blocks/file-explorer.tsx) |
| 43   | 메모 작성 / Note Editor      | R H  | `Segment` `Button` `RichTextEditor` `TextArea` `CheckResult` | 초안 편집·저장 결과·실패 시 내용 유지  | 보조 서식을 더보기로 접기           | [검수](../../../src/features/system/blocks/notes.tsx)         |

### 소통 · Communication (4)

| 번호 | 과업                            | 참고 | 기존 조합                                                   | 조작과 검수 기준                        | 좁은 폭                         | 상태                                                    |
| ---- | ------------------------------- | ---- | ----------------------------------------------------------- | --------------------------------------- | ------------------------------- | ------------------------------------------------------- |
| 44   | 알림함 / Notification Inbox     | R H  | `Button` `Tabs` `Badge` `Disclosure`                        | 읽지 않음 필터·모두 읽기·취소           | 시각과 상세 내용을 별도 행으로  | [검수](../../../src/features/system/blocks/inbox.tsx)         |
| 45   | 댓글 스레드 / Comment Thread    | R H  | `Avatar` `EmojiReactionButton` `Button` `TextArea`          | 댓글 작성·답글·반응·수정 취소           | 답글 들여쓰기 제한, 작성란 유지 | [검수](../../../src/features/system/blocks/comments.tsx)      |
| 46   | 대화 찾기 / Conversation Search | U H  | `Tabs` `ChatListView` `Dropdown` `Button`                   | 대화 검색·고정·보관·복구                | 선택한 대화 아래 관리 메뉴      | [검수](../../../src/features/system/blocks/conversations.tsx) |
| 47   | 공유 대상 설정 / Share Access   | R H  | `AvatarGroup` `Avatar` `ComboBox` `Select` `Button` `Badge` | 대상 추가·읽기/편집 권한 변경·링크 복사 | 대상별 권한을 이름 아래로 이동  | [검수](../../../src/features/system/blocks/sharing.tsx)       |

### AI와 에이전트 · AI & Agents (7)

| 번호 | 과업                                 | 참고 | 기존 조합                                                                 | 조작과 검수 기준                                   | 좁은 폭                                  | 상태                                                        |
| ---- | ------------------------------------ | ---- | ------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------- |
| 48   | AI 메시지 작성 / AI Composer         | U H  | `PromptInput` `ModelSelector` `ChatAttachment` `ChatMessage`              | 모델 변경·파일 제거·전송·생성 중지와 재시도        | 모델명 단축, 입력 도구 한 줄 유지        | [검수](../../../src/features/system/blocks/composer.tsx)          |
| 49   | 에이전트 실행 승인 / Agent Execution | U E  | `AgentProgress` `ApprovalCard` `Badge` `Button`                           | 진행 → 범위 검토 → 승인·거절·실패 재시도·공유 취소 | 검토 중 완료 단계 접기, 승인 버튼 줄바꿈 | [검수](../../../src/features/system/blocks/execution.tsx)         |
| 50   | 출처가 있는 답변 / Cited Answer      | U E  | `Badge` `Markdown` `Button` `ChatSource`                                  | 근거 선택·인용 위치 확인·누락 출처 구분            | 본문 아래 원문과 인용 위치 표시          | [검수](../../../src/features/system/blocks/cited-answer.tsx)      |
| 51   | 도구 호출 내역 / Tool History        | E U  | `Badge` `Button` `ChatTool` `Tabs` `CodeBlock`                            | 입력·출력 전환·민감값 가림·오류 재시도             | 이력 아래에 입력·출력 탭 배치            | [검수](../../../src/features/system/blocks/tool-history.tsx)      |
| 52   | 답변 비교 / Answer Comparison        | U H  | `ChatMessageActions` `ChatMessage` `Button` `RadioGroup` `Tabs`           | 두 결과 선택·복사·선택 변경                        | 탭으로 비교하고 선택은 별도 유지         | [검수](../../../src/features/system/blocks/answer-comparison.tsx) |
| 53   | 초안 수정 제안 / Draft Review        | U E  | `TextArea` `Button`                                                       | 원문·제안 비교 → 적용 또는 거부 → 복원             | 변경 부분만 원문·제안 순으로 표시        | [검수](../../../src/features/system/blocks/draft-review.tsx)      |
| 54   | 음성 질의 / Voice Query              | U H  | `VoiceVisualizer` `Badge` `MicSelector` `SpeechInput` `TextArea` `Button` | 장치 선택·녹음 취소·텍스트 검토 후 전송            | 장치·파형·조작을 구분하고 직접 입력 제공 | [검수](../../../src/features/system/blocks/voice-query.tsx)       |

### 결제 · Billing (4)

| 번호 | 과업                        | 참고 | 기존 조합                                                       | 조작과 검수 기준                            | 좁은 폭                               | 상태                                                      |
| ---- | --------------------------- | ---- | --------------------------------------------------------------- | ------------------------------------------- | ------------------------------------- | --------------------------------------------------------- |
| 55   | 요금제 변경 / Change Plan   | R H  | `Segment` `RadioGroup` `Badge` `AlertDialog` `Button`           | 결제 주기별 총액 비교 → 변경 확인           | 혜택과 가격을 분리하고 총액 먼저 표시 | [검수](../../../src/features/system/blocks/plans.tsx)           |
| 56   | 결제 수단 / Payment Methods | R A  | `Badge` `RadioGroup` `AlertDialog` `Button`                     | 마스킹된 예시 카드 선택·기본 변경·삭제 제한 | 기본 카드 표시를 별도 행으로 이동     | [검수](../../../src/features/system/blocks/payment-methods.tsx) |
| 57   | 청구 내역 / Invoice History | R S  | `Badge` `Button` `Select` `Table` `Disclosure` `Modal`          | 기간별 검색·처리 상태 확인·예시 영수증 보기 | 청구 행을 펼쳐 상태와 영수증 확인     | [검수](../../../src/features/system/blocks/invoices.tsx)        |
| 58   | 사용량 한도 / Usage Limit   | R H  | `Segment` `Badge` `NumberValue` `ProgressBar` `Switch` `Slider` | 한도 비교·경고 임계값 변경·초과 상태 확인   | 사용량 아래에 알림 기준 배치          | [검수](../../../src/features/system/blocks/usage-limit.tsx)     |

### 피드백 · Feedback (4)

| 번호 | 과업                           | 참고 | 기존 조합                                                | 조작과 검수 기준                         | 좁은 폭                                   | 상태                                                     |
| ---- | ------------------------------ | ---- | -------------------------------------------------------- | ---------------------------------------- | ----------------------------------------- | -------------------------------------------------------- |
| 59   | 첫 데이터 추가 / First Record  | S H  | `Badge` `Modal` `EmptyState` `Button` `Input` `DropZone` | 직접 만들기·예제 불러오기·빈 상태 복귀   | 직접 만들기와 예제 불러오기를 세로로 배치 | [검수](../../../src/features/system/blocks/first-record.tsx)   |
| 60   | 저장 충돌 해결 / Save Conflict | R T  | `Badge` `TextArea` `Alert` `Button` `Modal` `RadioGroup` | 로컬 변경과 최신본 비교 → 선택·재시도    | 두 버전을 위아래로 비교                   | [검수](../../../src/features/system/blocks/save-conflict.tsx)  |
| 61   | 서비스 상태 / Service Status   | R H  | `Button` `Badge` `Disclosure` `Timeline`                 | 장애 영향 확인·복구 이력 펼치기·새로고침 | 기준 시각 아래에 영향과 이력 표시         | [검수](../../../src/features/system/blocks/service-status.tsx) |
| 62   | 의견 보내기 / Send Feedback    | R T  | `CheckResult` `Button` `Rating` `TextArea`               | 평가 → 선택적 의견 → 제출·다시 작성      | 평가 안내와 의견 입력을 별도 행으로 표시  | [검수](../../../src/features/system/blocks/feedback.tsx)       |

## 검수 기록

- **목록·상세**: 1440·768px 라이트, 390·320px 다크에서 마지막 항목까지 스크롤했다. 1440·320px에서는 62개 상세 모두 네 가지 폭, 확대·복귀, 초점, 구성 링크, 가로 넘침을 확인했다. 데스크톱에서 복사된 소스와 배포용 JSON의 내용을 비교했다.
- **렌더링 보정**: 넓은 분석 패널에서 축만 좁게 모이던 차트의 그리기 폭을 실측해 조정했다. 확대 시 사이트 헤더와 하단 페이드가 겹치지 않게 했고, 메뉴 닫기 이후 확대 종료 초점이 원래 버튼으로 돌아오도록 수정했다. 모바일에서는 AI 모델명을 줄이고 승인 시 이미 끝난 진행 목록을 접었다.
- **동작**: 로그인 오류·비밀번호 표시·완료, 알림 채널 간 편집 유지·취소·저장, 집계값 및 키보드 탐색, 소유자 보호·팀원 제거 확인과 복원, 파일 선택·삭제·응답 중단과 재시도, 승인·거절·모의 실패·공유 취소를 검증했다. 기본 예제는 로그인·알림 서버 실패를 발생시키지 않는다. 별도 서버 연동과 실기기 보조공학 검수는 포함하지 않는다.
- **1차 확장 16개**: 회원가입 동의 구분, 인증 코드 붙여넣기·만료·재발송, 재설정 불일치, 재인증 후 선택 영역 복귀를 확인했다. 작업실 주소 중복과 단계 이동, 초대 실패 주소만 재시도, 관심 주제 건너뛰기, 체크리스트 되돌리기도 검사했다. 프로필 사진은 로컬 파일을 선택하고 확대·적용·제거한다. 공개 항목 편집, 인증 후 기본 연락처 교체와 삭제 확인, 테마·색상과 모션 초기화, 기기 로그아웃, 권한 연결과 해제, 작업실 이름 일치 검증과 취소·다시 체험하기를 점검했다.
- **추가 보정**: 회원가입과 인증 코드, 비밀번호 재설정과 세션 재인증을 각각 짝지었다. 320px에서 이메일, 인증 입력칸, 관심 주제와 현재 기기의 레이아웃을 조정했다. 목록 복귀 때 늦게 로드된 관심 주제 카드가 초점을 가져가던 현상을 고치고 화면 밖 블록의 첫 렌더와 실제 사용자 조작을 구분해 검사한다.
- **2차 확장 18개**: 탐색·입력·데이터 관리·분석을 각각 5개로 맞췄다. 탐색은 접었을 때 아이콘의 중심, 서랍과 명령창의 초점 복귀, 작업실 선택과 알림 수를 검수했다. 빠른 명령은 단축키(Alt+K)를 블록 안에서만 받는다. 입력은 주소 검색 및 직접 입력, 예약 마감 구분, 파일 취소·부분 재전송, 이전 단계 값 보존, 조건 추가·오류 수정을 확인했다.
- **데이터와 분석**: 기간 조회·페이지 이동, 필터 저장과 실행 취소, 인용 부호가 있는 CSV의 열 연결과 행 수정, 버전 복원을 검수했다. 분석은 목표 초과·달성·잘못된 목표를 구분한다. 원형 차트는 선택 가능한 조각을 포인터와 키보드로 고를 수 있다. 전환율은 기준 인원이 0이면 —로 표기하고 날짜별 추이는 결측 구간을 끊되 단독 관측값은 점으로 남긴다.
- **검수 보정**: 좁은 화면에서 조건 편집기의 삭제 버튼이 지표명 영역을 침범하지 않도록 옮겼다. 주소 입력의 중복 문구, 경로 구분자, 하단 탭 알림 배지, 파일 크기 안내와 CSV 편집 배치를 정돈했다. 차트 눈금은 작은 폭에서 개수를 줄이고 글자 크기를 확보했다. 예약은 2027년 1~2월, 지표 비교는 2026년 12월의 예시 자료다. 실제 전송이나 저장은 연결하지 않았다.
- **3차 확장 14개**: 업무 5개, 소통 4개, AI 5개를 추가했다. 업무에서는 일정 충돌, 완료 숨기기·복구, 드래그와 버튼으로 단계 이동, 중복 이름과 초점 복귀, 메모 저장 실패 후 내용 보존·재시도를 확인했다. 소통에서는 일괄 읽음 취소, 답글·반응·수정 취소, 대화 고정·보관·복구, 권한 변경과 링크 복사를 확인했다. 선택한 대화의 관리 동작은 목록 아래에 모았다.
- **AI와 에이전트**: 인용 위치와 원문이 없는 경우, 도구의 민감값 가림·복사·재시도를 검수했다. 답변 비교는 두 열이 탭으로 바뀌어도 미리보기와 선택을 구분한다. 초안 수정은 일치하는 문장만 바꾸고 직전 원문으로 돌아갈 수 있다. 음성 질의는 예시 장치와 문장을 사용하는 시연이다. 마이크 권한 요청 없이 취소, 텍스트 검토와 직접 입력, 명시적 전송을 확인했다.
- **3차 화면 보정**: 작은 화면에서 일정 날짜와 서식 도구를 정돈했다. 다크 모드의 도구 오류 대비를 높이고, 녹음 상태의 중복 표시를 제거했다. 도구 결과 복사와 예제 소스 복사도 별도로 확인한다.
- **4차 결제 4개**: 월간·연간 총액, 변경 확인·취소, 기본 카드 변경과 삭제 제한을 확인했다. 청구 목록은 요금제와 금액을 맞추고 결제 완료 건만 합산한다. 기간·상태 조합의 빈 결과, 예시 영수증 닫기와 초점 복귀, 알림 기준 조절·비활성화와 한도 초과를 검수했다. 예시 카드의 끝 네 자리만 사용하고 결제 요청은 보내지 않는다.
- **4차 피드백 4개**: 첫 자료는 직접 만들기, 예제 추가, 로컬 파일 이름만 가져오기와 빈 상태 복귀를 지원한다. 저장 충돌은 두 버전 중 하나를 선택하며 예시에서는 첫 저장이 실패한다. 취소와 실패 시 초안 보존, 재시도와 초점 복귀를 확인했다. 서비스 상태는 새로고침하면 복구 시점으로 이동하고 이력이 중복되지 않는다. 의견 보내기는 별점만으로도 가능하며 300자 제한과 재작성 시 초기화를 확인했다. 기본 예제는 모두 로컬에서만 동작한다.
- **전체 디자인 검수**: 13개 분류의 62개 블록을 1440px 라이트와 320px 다크에서 비교했다. 카드의 외곽과 제목·보조 문구 위계를 맞추고, 작은 화면에서 차트 날짜가 겹치지 않도록 28일 보기의 주별 시작일을 표시했다. 세션 재인증과 작업실 삭제는 넓은 화면에서 내용과 확인 동작을 나란히, 좁은 화면에서는 위아래로 배치한다. 검색 결과의 분류별 개수와 각 행의 배치, 미리보기와 설치 CSS를 회귀 검사에 포함했다.
- **배포 전**: `yarn registry:build` 후 `yarn registry:validate`로 329개를 확인하고, 예제 226개를 하나의 격리 프로젝트에 설치해 CSS와 타입을 확인했다. 화면의 전시 수와 설치 단위 수는 다르다.

서버 주소는 `SITE_URL`로 지정한다. 기존 시나리오·예전 링크·공개 탭·분류 탐색과 템플릿 미노출도 회귀 검사에 포함한다.

```sh
node design-system/tests/blocks/blocks.browser.mjs
node design-system/tests/blocks/block-access.browser.mjs
node design-system/tests/blocks/block-auth.browser.mjs
node design-system/tests/blocks/block-onboarding.browser.mjs
node design-system/tests/blocks/block-profile.browser.mjs
node design-system/tests/blocks/block-settings.browser.mjs
node design-system/tests/blocks/block-navigation.browser.mjs
node design-system/tests/blocks/block-forms.browser.mjs
node design-system/tests/blocks/block-management.browser.mjs
node design-system/tests/blocks/block-analytics.browser.mjs
node design-system/tests/blocks/block-productivity.browser.mjs
node design-system/tests/blocks/block-communication.browser.mjs
node design-system/tests/blocks/block-sources.browser.mjs
node design-system/tests/blocks/block-responses.browser.mjs
node design-system/tests/blocks/block-payment.browser.mjs
node design-system/tests/blocks/block-billing.browser.mjs
node design-system/tests/blocks/block-recovery.browser.mjs
node design-system/tests/blocks/block-feedback.browser.mjs
node design-system/tests/components/verify-charts.mjs
node design-system/tests/blocks/block-data.browser.mjs
node design-system/tests/blocks/block-ai.browser.mjs
node design-system/tests/showcase/showcase-sections.browser.mjs
node design-system/tests/showcase/scenarios.browser.mjs
node design-system/tests/showcase/install-smoke.mjs --all
```

## 다음 단계

- **추가 확인**: 실기기 화면 읽기와 키보드 순서, 긴 사용자 입력과 오류 상태를 추가로 점검한다.
- **템플릿**: 검증된 블록으로 화면을 설계한다. 공개 전까지 상단 탭에 표시하지 않는다.
