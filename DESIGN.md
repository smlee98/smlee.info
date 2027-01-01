# SMLEE 디자인 시스템

## 디자인 기준

`/foundation`에서 그림과 제목을 골라 색상, 글자, 모션 등 17개 주제의 예시를 직접 조작해요. 디자인 토큰 문서에서는 32개 항목을 검색하고 이름과 값을 복사할 수 있어요. 기본 글자색은 `text`나 `--ink`로 찾아요.

색상 문서에서 테마에 따른 강조색과 글자색을 비교해요. 데이터 시각화에서는 0건과 기록이 없는 날을 구분하고, 입력과 검증에서는 예약 인원을 수정해요. 피드백 문서에서는 저장을 누른 순간부터 결과를 확인하고 다시 시도할 때까지의 흐름을 살펴봐요. [주제별 문서와 확인 방법](./design-system/specs/foundations.md)

## 컴포넌트 메뉴

`/components`에서 기본 조작, 선택, 입력, 탐색, 피드백, 오버레이, 정보 표현, 도구와 반응, 폼과 편집, 날짜와 시간, 숫자와 표, 차트와 지도, 대화와 미디어 열세 그룹의 미리보기 68개를 둘러봐요. 각 카드에는 영어 이름을 쓰고 다음 줄에 쓰임을 한글 한 문장으로 설명해요. 설명은 한 줄에 들어가도록 짧게 써요. 한글 이름이나 ‘음량’, ‘단일 선택’, ‘인증번호’, ‘현재 위치’ 같은 표현으로 검색할 수 있어요. 카드 어디를 눌러도 상세 문서가 열려요. 예시는 상세 화면에서 조작해요.

차트와 지도 그룹까지 전체 68개 화면 중 61개를 확인했어요. [대화와 미디어 그룹 7개](/components?q=대화와%20미디어)를 검토하고 있어요. Textarea는 별도 화면으로 구성하고 Link는 Button에, 목록 선택은 List View에 합쳐 69개 항목을 68개 화면으로 구성해요. [그룹별 진행 현황](./design-system/specs/component-roadmap.md)

| 경로                                     | 살펴볼 내용                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `/components/view/button`                | Fill과 Weak에 다섯 가지 색상을 적용한 열 가지 조합을 비교해요. 버튼을 누르면 쓰임을 볼 수 있어요. |
| `/components/view/switch`                | 설정 이름을 누르거나 손잡이를 끌어 알림음과 진동을 바꿔요.                                        |
| `/components/view/slider`                | 음량을 1%, 5%, 10%씩 조절하고 설정 이름 옆에서 현재 값을 확인해요.                                |
| `/components/view/checkbox`              | 알림 채널을 하나씩 고르고 ‘전체 선택’의 가로선과 체크 표시를 비교해요.                            |
| `/components/view/radio-group`           | 배송 방법을 하나만 고르고 배송 기간과 비용을 비교해요.                                            |
| `/components/view/segment`               | 독서 상태를 바꾸면 같은 목록에서 해당하는 책만 보여요.                                            |
| `/components/view/input`                 | 한 줄로 입력하고 지우기 버튼과 입력값 안내를 확인해요.                                            |
| `/components/view/text-area`             | 여러 줄로 작성하며 글자 수 제한과 읽기 전용 상태를 살펴봐요.                                      |
| `/components/view/select`                | 항목을 선택하고 다음 선택지가 달라지는 과정을 확인해요.                                           |
| `/components/view/input-otp`             | 예시 숫자를 입력하거나 붙여넣어 자리 수와 오류 안내를 확인해요.                                   |
| `/components/view/tabs`                  | 밑줄형과 채움형 탭을 비교하고 방향키로 내용을 바꿔요.                                             |
| `/components/view/bottom-tab`            | 아이콘을 누르거나 선택 표시를 끌어 주요 화면을 바꿔요.                                            |
| `/components/view/breadcrumbs`           | 현재 위치를 확인하고 말줄임표로 숨은 경로를 펼쳐요.                                               |
| `/components/view/pagination`            | 원하는 페이지를 열고 처음과 마지막에 쓸 수 있는 버튼을 비교해요.                                  |
| `/components/view/stepper`               | 진행 중인 단계를 확인하고 이전에 작성한 내용을 수정해요.                                          |
| `/components/view/button#link`           | 버튼과 링크의 쓰임을 비교해요.                                                                    |
| `/components/view/accordion`             | 제목을 눌러 내용을 열고 닫거나 여러 항목을 함께 펼쳐요.                                           |
| `/components/view/command`               | 검색어로 명령을 찾고 방향키와 Enter로 실행해요.                                                   |
| `/components/view/toast`                 | 작업 결과를 확인하고 실행을 취소해요.                                                             |
| `/components/view/alert`                 | 안내를 읽고 다음 행동을 선택해요.                                                                 |
| `/components/view/progress-bar`          | 작업의 진행률과 완료 상태를 확인해요.                                                             |
| `/components/view/meter`                 | 남은 용량과 한도를 넘은 값을 살펴봐요.                                                            |
| `/components/view/skeleton`              | 불러오기 전후의 이미지와 글 위치를 비교해요.                                                      |
| `/components/view/empty-state`           | 빈 목록에 글을 담고 검색어나 조건을 지워요.                                                       |
| `/components/view/modal`                 | 내용을 편집한 뒤 저장하거나 삭제를 취소해요.                                                      |
| `/components/view/sheet`                 | 하단 시트의 높이를 조절하고 옆에서 열리는 시트와 비교해요.                                        |
| `/components/view/dropdown`              | 항목별 작업을 실행하고 정렬 기준을 바꿔요.                                                        |
| `/components/view/popover`               | 버튼 주변의 설명을 읽고 옵션을 바꿔요.                                                            |
| `/components/view/tooltip`               | 아이콘에 초점을 옮겨 설명이 표시되는 위치를 확인해요.                                             |
| `/components/view/avatar`                | 프로필 이미지와 이름, 여러 참여자의 표시를 비교해요.                                              |
| `/components/view/badge`                 | 상태와 알림 개수를 확인하고 표시 한도를 살펴봐요.                                                 |
| `/components/view/card`                  | 문서를 미리 보고 원하는 카드를 선택해요.                                                          |
| `/components/view/list-view`             | 사람을 검색하고 한 명 또는 여러 명을 선택해요.                                                    |
| `/components/view/timeline`              | 기록을 시간 순서로 읽고 진행 상태를 확인해요.                                                     |
| `/components/view/carousel`              | 풍경을 넘기거나 작은 그림으로 원하는 장면을 골라요.                                               |
| `/components/view/file-tree`             | 폴더를 펼치고 파일을 선택해요.                                                                    |
| `/components/view/toggle-button`         | 북마크를 저장하거나 해제하고 비활성 상태를 확인해요.                                              |
| `/components/view/emoji-reaction-button` | 이모지로 반응하고 다시 눌러 취소해요.                                                             |
| `/components/view/rating`                | 별점을 0.5점씩 선택하고 평균 점수를 확인해요.                                                     |
| `/components/view/toolbar`               | 글자 서식과 문단 정렬을 바꾸고 실행을 취소하거나 다시 실행해요.                                   |
| `/components/view/resizable`             | 경계선을 움직여 각 영역의 비율을 확인하고 기본 크기로 복원해요.                                   |
| `/components/view/fieldset`              | 새 댓글과 답글 알림을 묶고 입력 오류를 확인해요.                                                  |
| `/components/view/search-field`          | 음반을 검색하고 검색어를 지워 전체 목록으로 돌아가요.                                             |
| `/components/view/number-field`          | 인쇄 수량과 예산을 입력하고 무게를 0.5kg씩 조절해요.                                              |
| `/components/view/combo-box`             | 악기를 검색하고 목록에 없는 악기를 추가해요.                                                      |
| `/components/view/tag-group`             | 책의 주제를 태그로 추가하고 수정하거나 삭제해요.                                                  |
| `/components/view/drop-zone`             | 파일을 선택하거나 끌어 놓고 허용 조건을 확인해요.                                                 |
| `/components/view/color-picker`          | 채도와 밝기, 색조와 불투명도를 조절해요.                                                          |
| `/components/view/rich-text-editor`      | 글자와 문단의 서식을 바꾸고 실행을 취소하거나 다시 실행해요.                                      |
| `/components/view/calendar`              | 날짜나 기간을 고르고 선택할 수 없는 날을 확인해요.                                                |
| `/components/view/date-picker`           | 날짜를 직접 입력하거나 달력에서 고르고 입력 오류를 수정해요.                                      |
| `/components/view/time-field`            | 오전과 오후, 24시간 형식을 비교하고 허용 범위와 간격에 맞춰 시간을 입력해요.                      |
| `/components/view/number-value`          | 자릿수와 단위, 숫자 세기와 자리별 전환을 살펴봐요.                                                |
| `/components/view/kpi`                   | 기간별 지표를 비교하고 증가와 감소의 의미를 확인해요.                                             |
| `/components/view/table`                 | 열을 정렬하고 선택한 행의 합계를 기간별로 확인해요.                                               |
| `/components/view/data-grid`             | 셀을 편집하고 정렬한 뒤 잘못 입력한 값을 수정하거나 취소해요.                                     |
| `/components/view/line-chart`            | 요일별 추이와 빠진 기록을 구분하고 유입 경로를 누적해요.                                          |
| `/components/view/bar-chart`             | 항목별 수치를 비교하고 방향과 정렬 순서를 바꿔요.                                                 |
| `/components/view/pie-chart`             | 전체에서 각 항목이 차지하는 비율을 확인해요.                                                      |
| `/components/view/radar-chart`           | 여러 평가 항목의 점수를 같은 기준으로 비교해요.                                                   |
| `/components/view/github-contributions`  | 날짜별 활동량을 색과 건수로 살펴봐요.                                                             |
| `/components/view/map`                   | 지역을 바꾸고 지도에서 장소를 선택해요.                                                           |
| `/components/view/chat-message`          | 질문과 답변을 읽고, 문장을 인용하거나 답변을 복사해요.                                            |
| `/components/view/markdown`              | 제목, 목록, 표, 코드가 포함된 문서를 읽어요.                                                      |
| `/components/view/streaming-text`        | 답변 속도를 바꾸고 중지한 곳에서 이어서 읽어요.                                                   |
| `/components/view/prompt-input`          | 제안 문구를 선택하고 파일을 첨부해요. 응답을 중지하면 초안이 돌아와요.                            |
| `/components/view/agent-progress`        | 작업 단계를 열어 내용을 확인하고, 승인하거나 다시 시도해요.                                       |
| `/components/view/speech-input`          | 녹음을 듣고 예시 음성을 받아써요. 마이크를 연결해 직접 녹음할 수도 있어요.                        |
| `/components/view/audio-player`          | 기기에서 고른 파일을 재생하고 위치와 속도를 조절해요.                                             |
| `/block-preview/booking`                 | 독립 미리보기에서 예약 가능 시간과 마감된 시간을 확인해요.                                        |

이전 주소 `/components/link`와 `/components/view/link`는 `/components/view/button#link`로 이동해요. `/components/checkbox`처럼 항목 이름을 바로 붙인 주소는 각각의 상세 문서로 이동해요. `/components/textarea`와 `/components/view/textarea`는 `/components/view/text-area`로 이동해요. 기존 `alert-dialog`, `drawer`, `context-menu`, `hover-card` 주소는 각각 모달, 시트, 드롭다운, 팝오버의 세 번째 예시로 연결해요. 기존 `avatar-group`, `chip`, `item-card`, `item-card-group` 주소는 각각 참여자 모음, 상태 표시, 문서 미리보기, 카드 선택으로 연결해요. 기존 `bookmark-button`, `toggle-button-group`, `emoji-picker`, `action-bar` 주소는 각각 선택과 해제, 분할 선택의 보기 전환, 반응 추가, 실행 취소와 다시 실행으로 연결해요. 입력 묶음의 이전 주소 `label`, `description`, `field-error`, `error-message`는 도움말과 오류로 연결해요. `number-stepper`는 수량 조절로, `autocomplete`는 검색과 선택으로 연결해요. `color-area`는 색상 선택, `color-slider`는 불투명도와 적용, `color-field`, `color-swatch`, `color-swatch-picker`는 색상 코드와 표본으로 이동해요. 이전 `list-box` 주소는 목록에서 한 명을 선택하는 예시로 연결해요.

대화와 미디어의 이전 주소 중 `chat-message-actions`는 답변 동작, `chat-source`는 인용 예시로 연결해요. `chat-tool`, `chain-of-thought`, `reasoning`은 작업 단계로 이동해요. `prompt-suggestion`은 메시지 작성, `chat-attachment`는 파일 첨부, `model-selector`는 답변 방식을 고르는 응답 중지 예시로 연결해요. `text-shimmer`와 `thinking-indicator`는 실시간 답변, `code-block`은 마크다운 코드 예시로 연결해요. `voice-visualizer`는 녹음, `mic-selector`는 마이크 선택, `waveform`은 오디오 재생 예시로 이동해요. 기존 블록과 나머지 등록된 메뉴 주소는 목록으로 임시 이동해요(HTTP 307).

## 프로젝트에서 쓰기

`yarn dev`로 프로젝트를 실행해요.

### shadcn/ui 원본을 복사하는 규칙

1. 먼저 `src/components/ui`와 `src/components/base/ui`에서 대응하는 shadcn/ui 원본을 찾아요. 원본과 외부 라이브러리는 수정하거나 삭제하지 않아요.
2. 대응하는 원본 파일을 작업 폴더로 그대로 복사해요. 사본 안에서 구조와 접근성 동작을 유지하면서 디자인 토큰, 상태, 공개 속성과 동작을 조정해요. 여러 화면에서 같은 사본을 쓰면 공통 요소로 두고 가져와요.
3. 모든 공개 컴포넌트는 사본인 `source.tsx` 안에 구현해요. `index.ts`가 여기서 공개 함수를 직접 내보내요. 대응하는 전용 원본이 없으면 가장 가까운 원본을 복사해 확장해요. 보조 요소도 설치된 원본 사본을 사용해요.
4. 블록과 조합 화면은 `@/features/smlee/components`의 공개 컴포넌트만 조합해요. 배치와 데이터, 화면의 상태와 이벤트를 연결해요. 폼이나 제목 같은 의미 구조와 아이콘은 블록에 둘 수 있어요. 새로운 컨트롤이나 표현이 필요하면 먼저 컴포넌트 사본에 옵션을 추가해요.

예를 들어 `src/components/ui/button.tsx`를 복사한 `src/features/smlee/components/button/source.tsx`에서 `Button`과 `ActionButton`을 제공해요. 예약 블록은 날짜를 고를 때 `Calendar`를, 예약을 확정할 때 `Button`을 사용해요.

각 사본의 첫 줄에서 원본 경로를 확인할 수 있어요. `src/scripts/ui-integrity.test.ts`는 설치된 원본의 변경을, `src/scripts/smlee-registry.test.ts`는 컴포넌트 내보내기와 블록의 의존성, 배포 파일의 일치를 확인해요.

홈과 블로그를 포함한 사이트의 공통 레이아웃은 최대 너비 72rem을 써요. 컴포넌트 메뉴는 사이트의 밝은 화면과 어두운 화면 설정을 따라요. Wanted Sans 단일 글꼴 규칙은 SMLEE 컴포넌트와 디자인 기준에 적용해요.

`src/features/smlee` 안에서 다음 역할을 나눠요.

- `foundations/tokens.json`에서 기존 컴포넌트에 쓰는 원색, 역할, 수치와 사용 기준을 관리해요. `yarn tsx src/scripts/smlee-tokens.mts`로 CSS 변수를 갱신해요.
- `foundations/base.css`는 `data-smlee` 영역에 적용해요. 프로젝트에서 제공하는 Wanted Sans를 본문, 숫자, 코드에 함께 써요. 외부 프로젝트에서는 Wanted Sans를 불러오고 `--font-wanted-sans`로 연결해요.
- `primitives`가 드래그, 초점 복귀, 동작 줄이기와 상태 알림을 제공해요.
- `components`와 `blocks`의 각 폴더에서 `index.ts`로 공개하는 컴포넌트와 타입을 확인할 수 있어요. `props.ts`는 입력과 콜백을 정의해요. 컴포넌트는 `source.tsx`, 블록은 `view.tsx`를 읽으면 돼요. `style.css`는 같은 폴더의 스타일을 담아요.
- `screens`는 블록을 하나의 업무 흐름으로 연결해요. `examples`에서 전달하는 예시 데이터와 응답은 실제 계정이나 결제, 예약을 변경하지 않아요. 서비스에 연결할 때는 호스트가 데이터를 제공하고 성공과 실패를 콜백으로 알려 줘요.
- `catalog`에는 기존 항목과 경로, 사용 기준이 있어요. `docs`는 독립 블록 미리보기를 지원해요.

```tsx
import { Button } from "@/features/smlee/components/button"

import "@/features/smlee/foundations/base.css"

export function ExportAction({ save }: { save: () => Promise<void> }) {
  return (
    <div data-smlee="" data-mode="light">
      <Button label="사진 저장" onPress={save} />
    </div>
  )
}
```

이 예제는 클라이언트 컴포넌트에서 사용해요. `data-mode`로 밝은 화면과 어두운 화면을 지정해요. `data-motion="reduce"` 또는 기기의 동작 줄이기 설정을 적용하면 움직임이 없어도 결과를 확인할 수 있어요.

## 설치와 확인

상세 문서의 **코드 보기**에서 현재 설정을 반영한 프로젝트 예제를 복사할 수 있어요. 예제는 `src/features/smlee-comparison`의 비교용 사본을 사용해요. 새 컴포넌트의 구현과 설치 안내는 전체 명세 검토와 승인 이후에 진행해요.

기존 설치용 소스는 `src/features/smlee`에, 배포 파일은 `public/r`에 보관해요.

재사용할 항목을 변경했다면 `yarn registry:build`로 생성물을 갱신하고 `yarn registry:validate`로 의존 관계와 형식을 확인해요. `yarn check-types`, `yarn lint`, `yarn test:run`으로 타입, 코드 규칙, 토큰의 명도 대비, 공개 경로와 설치 파일을 검사해요.

브라우저에서는 다음 흐름을 확인해요.

1. 검색창에서 한글과 영문으로 찾아보고 상세 화면에서 돌아왔을 때 검색어가 남는지 확인해요.
2. 키보드로 조작한 뒤 버튼은 ‘비활성’을 선택하고, 스위치는 ‘알림 받기’를 꺼요. 슬라이더는 ‘음소거’를 켜요. 각 예시에서 입력이 막히는지 확인해요.
3. 좁은 화면과 넓은 화면, 밝은 테마와 어두운 테마에서 긴 문장과 숫자, 입력 오류가 읽히는지 확인해요.
4. 옵션을 바꾸고 ‘코드 보기’에서 화면에 표시된 예제와 복사한 코드를 비교해요.
5. 체크박스와 라디오의 항목 이름을 연달아 눌러도 글자가 선택되지 않는지 확인해요. 설명 본문과 예제 코드는 드래그해 복사할 수 있어요.
