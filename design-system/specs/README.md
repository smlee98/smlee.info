# SMLEE 2단계 설계

**디자인 기준의 17개 주제를 각각 상세 문서로 열어 볼 수 있어요.** `/foundation`에서 그림과 제목을 고르거나, 디자인 토큰부터 문서 아래의 다음 주제 링크를 따라 한 편씩 확인해요. [주제별 주소와 검수 항목](./foundations.md)

기본형의 버튼, 스위치, 음량 슬라이더를 기준으로 전체 컴포넌트와 블록을 설계해요. 하단 탭과 분할 선택의 동작을 확인했고, 알림 설정에서 여러 조작을 함께 살펴볼 수 있어요.

## 2.1 표면과 움직임 비교

1. **기본형** — `/foundations/compare`에서 버튼의 눌림과 스위치·음량 손잡이의 변화를 확인했어요.
2. **하단 탭** — `/foundations/compare/bottom-tab`에서 같은 장면과 스크롤 위치로 두 배경을 비교한 뒤 **A · 기본 배경**을 선택했어요. 탭 바탕은 단색으로 유지하고 조작 중 선택 표시만 유리로 바뀌어요.
3. **분할 선택** — `/foundations/compare/segment`에서 한 가지를 고를 때 조작 중에만 선택 표시가 유리로 바뀌도록 정했어요.

- [적용 원칙](./material.md)에서 선택한 하단 탭의 크기와 동작, 배경별 차이를 확인해요.
- [컴포넌트별 검토표](./material-coverage.md)에서 69개 컴포넌트의 제안과 블록·조합 화면에서 실제로 쓰는 곳을 살펴봐요.

## 첫 조합 예제 · 알림 설정

`/foundations/compare/notifications`에서 ‘메일’의 ‘마감 알림’을 켜고 ‘앱’의 ‘댓글’을 꺼 보세요. 채널을 오가며 변경을 확인하고 저장 전에 되돌릴 수 있어요.

상단에서 ‘실패 후 재시도’를 선택하고 저장해 보세요. 실패해도 변경한 값은 유지돼요. ‘다시 저장’을 누르면 재시도할 수 있어요. 저장은 이 화면 안에서만 이루어져요. 실제 알림 설정에 영향을 주지 않으며 새로고침하면 초기 상태로 돌아가요.

## 2.2 공통 디자인 기준

알림 설정에서 채널 선택, 스위치와 저장 버튼을 함께 확인했어요. `/foundations/compare/standards`에서 기본형의 색, 글자, 간격과 움직임을 살펴봐요. [공통 디자인 기준](./common-standards.md)에서 실제 사용값과 남은 대비 문제를 확인할 수 있어요.

밝은 화면의 버튼은 `/foundations/compare/button-contrast`에서 비교한 뒤 **A안**으로 정했어요. 흰 글자와 #0084FF 배경을 유지해요. 기본 상태의 대비는 3.66:1로 일반 글자 기준인 4.5:1에 못 미쳐요.

## 2.3 컴포넌트 메뉴와 개별 명세

`/components`에서 기본 조작, 선택, 입력, 탐색, 피드백, 오버레이, 정보 표현, 도구와 반응, 폼과 편집, 날짜와 시간, 숫자와 표, 차트와 지도, 대화와 미디어 열세 그룹의 미리보기 71개를 검색해요. 미리보기에는 회색 1px 테두리를 둘러 배경과 구분해요. 카드를 누르면 상세 문서에서 직접 조작하고 사용법과 키보드·터치 동작을 확인할 수 있어요.

[13개 그룹](./component-roadmap.md)의 상세 화면 71개와 예시 219개를 확인할 수 있어요. 기존 69개 항목 중 여러 줄 입력은 별도 화면으로 두고, 링크는 Button에서, 목록 선택은 List View에서 다뤄요. 각 상세 화면 아래에서 속성과 기본값을 펼쳐 볼 수 있어요.

- `/components/view/button`에서 Fill과 Weak에 다섯 가지 색상을 적용한 열 가지 조합을 비교해요. ‘기본’에서 버튼을 눌러 쓰임을 확인하고 ‘로딩’과 ‘비활성’으로 바꿔 보세요. 링크, 크기, 작업 버튼 묶음과 분할 버튼도 살펴볼 수 있어요.
- [복사 버튼](/components/view/copy-button)에서 주소, 코드, 긴 답변을 복사해요.
- `/components/view/switch`에서 설정 이름을 누르거나 손잡이를 끌어 보세요. ‘방해 금지’에는 설명을 덧붙였어요. ‘알림 받기’를 끄면 알림음과 진동을 바꿀 수 없어요.
- `/components/view/slider`에서 음량을 1%, 5%, 10%씩 조절해요. 음소거를 켜면 슬라이더가 비활성화돼요.
- `/components/view/checkbox`에서 알림 채널을 일부만 고르면 ‘전체 선택’에 가로선이 나타나요. 다시 누르면 모든 채널이 선택돼요.
- `/components/view/radio-group`에서 배송지를 하나 고르거나 방향키로 예약 시간을 바꿔요. 마감된 시간은 건너뛰어요.
- `/components/view/segment`에서 ‘읽는 중’과 ‘완독’을 오가며 목록을 바꿔요. 선택 표시를 끌다가 Esc를 누르면 이전 목록이 유지돼요.
- `/components/view/input`에서 한 줄을 입력하고 지우기 버튼을 눌러요. 입력을 마치고 다른 곳으로 이동해 안내가 어떻게 바뀌는지 확인해요.
- [비밀번호 입력](/components/view/password-field)에서 비밀번호를 보거나 가리고 새 비밀번호의 입력 조건을 확인해요.
- `/components/view/text-area`에서 줄을 바꾸고 글자 수 제한에 가까워질 때 표시를 살펴봐요.
- `/components/view/select`에서 목록을 열고 항목을 바꿔요. 선택에 따라 다음 항목이 어떻게 달라지는지 확인해요.
- `/components/view/input-otp`에서 예시 숫자를 붙여넣거나 방향키로 자리를 옮겨 수정해요.
- `/components/view/tabs`에서 밑줄형과 채움형 탭을 비교하고 방향키로 비활성 탭을 건너뛰어요.
- `/components/view/bottom-tab`에서 아이콘과 이름을 함께 쓸 때와 아이콘만 쓸 때를 비교해요. 선택 표시를 끌어 움직임을 확인해요.
- `/components/view/breadcrumbs`에서 말줄임표로 숨은 경로를 펼쳐 보고 상위 경로를 골라요.
- `/components/view/pagination`에서 번호나 이전·다음 버튼을 눌러 목록을 바꾸고 처음과 마지막 페이지의 상태를 확인해요.
- `/components/view/stepper`에서 현재 단계와 완료한 단계를 확인하고 이전 단계로 돌아가 내용을 수정해요.
- `/components/view/button#link`에서 버튼과 링크의 차이를 비교해요.
- `/components/view/accordion`에서 한 항목씩 열거나 여러 항목을 동시에 펼쳐요. 비활성 항목을 건너뛰는지도 확인해요.
- `/components/view/command`에서 명령을 검색해 실행하고 팔레트에서 글 목록과 정렬을 바꿔요.
- `/components/view/toast`에서 작업 결과를 확인하고 실행을 취소해요.
- `/components/view/alert`에서 안내를 읽고 다음 행동을 선택해요.
- `/components/view/progress-bar`에서 작업의 진행률과 완료 상태를 확인해요.
- `/components/view/meter`에서 남은 용량과 한도를 넘은 값을 살펴봐요.
- [스피너](/components/view/spinner)에서 자동 저장과 예약 시간 조회 중 대기 표시를 확인해요.
- `/components/view/skeleton`에서 불러오기 전후의 이미지와 글 위치를 비교해요.
- `/components/view/empty-state`에서 빈 목록에 글을 담고 검색어나 조건을 지워요.
- `/components/view/modal`에서 내용을 편집한 뒤 저장하거나 삭제를 취소해요.
- `/components/view/sheet`에서 하단 시트의 높이를 조절하고 옆에서 열리는 시트와 비교해요.
- `/components/view/dropdown`에서 항목별 작업을 실행하고 정렬 기준을 바꿔요.
- `/components/view/popover`에서 버튼 주변의 설명을 읽고 옵션을 바꿔요.
- `/components/view/tooltip`에서 아이콘에 초점을 옮겨 설명이 표시되는 위치를 확인해요.
- `/components/view/avatar`에서 프로필 이미지와 이름, 여러 참여자의 표시를 비교해요.
- `/components/view/badge`에서 상태와 알림 개수를 확인하고 표시 한도를 살펴봐요.
- `/components/view/card`에서 문서를 미리 보고 원하는 카드를 선택해요.
- `/components/view/list-view`에서 사람을 검색하고 한 명 또는 여러 명을 선택해요.
- `/components/view/timeline`에서 기록을 시간 순서로 읽고 진행 상태를 확인해요.
- `/components/view/carousel`에서 풍경을 넘기거나 작은 그림으로 원하는 장면을 골라요.
- `/components/view/file-tree`에서 폴더를 펼치고 파일을 선택해요.
- `/components/view/toggle-button`에서 북마크를 저장하거나 해제하고 여러 필터를 조합해요.
- `/components/view/emoji-reaction-button`에서 이모지로 반응하고 다시 눌러 취소해요.
- `/components/view/rating`에서 별점을 0.5점씩 선택하고 평균 점수를 확인해요.
- `/components/view/toolbar`에서 글자 서식과 문단 정렬을 바꾸고 실행을 취소하거나 다시 실행해요.
- `/components/view/resizable`에서 경계선을 움직여 각 영역의 비율을 확인하고 기본 크기로 복원해요.
- `/components/view/fieldset`에서 새 댓글과 답글 알림을 묶고 입력 오류를 확인해요.
- `/components/view/search-field`에서 음반을 검색하고 검색어를 지워 전체 목록으로 돌아가요.
- `/components/view/number-field`에서 인쇄 수량과 예산을 입력하고 무게를 0.5kg씩 조절해요.
- `/components/view/combo-box`에서 악기를 검색하고 목록에 없는 악기를 추가해요.
- `/components/view/tag-group`에서 책의 주제를 태그로 추가하고 수정하거나 삭제해요.
- `/components/view/drop-zone`에서 파일을 선택하거나 끌어 놓고 허용 조건을 확인해요.
- `/components/view/color-picker`에서 채도와 밝기, 색조와 불투명도를 조절해요.
- `/components/view/rich-text-editor`에서 글자와 문단의 서식을 바꾸고 실행을 취소하거나 다시 실행해요.
- `/components/view/calendar`에서 날짜나 기간을 고르고 선택할 수 없는 날을 확인해요.
- `/components/view/date-picker`에서 날짜를 직접 입력하거나 달력에서 고르고 입력 오류를 수정해요.
- `/components/view/time-field`에서 오전과 오후, 24시간 형식을 비교하고 허용 범위와 간격에 맞춰 시간을 입력해요.
- [KPI](/components/view/kpi#sparkline)에서 추이선을 따라 날짜별 수치와 변화량을 비교해요.
- [대화 메시지](/components/view/chat-message#sources)에서 출처 번호를 눌러 근거와 원문 링크를 확인해요.
- [메시지 입력](/components/view/prompt-input#follow-up)에서 후속 질문을 골라 내용을 고친 뒤 보내요.

체크박스와 라디오의 항목 이름을 눌러도 선택이 바뀌어요. 연달아 누르거나 이름 위에서 살짝 끌 때 글자가 선택되지 않도록 했어요.

각 예시의 ‘코드 보기’에서 `src/features/smlee-comparison`의 비교용 사본을 쓰는 프로젝트 예제를 복사해요. 기존 설치용 원본은 `src/features/smlee`에 보관하고, 새 컴포넌트의 구현과 설치는 전체 명세 검토와 승인 이후에 진행해요.

각 초안에서 사용 조건, 원본과 사본 경로, 옵션과 입력 동작, 설치본에서 확인할 항목을 살펴봐요.

- 기본 조작 · [버튼](./components/button.md) · [복사 버튼](./components/copy-button.md) · [링크](./components/link.md) · [스위치](./components/switch.md) · [음량 슬라이더](./components/slider.md)
- 선택 · [체크박스](./components/checkbox.md) · [라디오 그룹](./components/radio-group.md) · [분할 선택](./components/segment.md)
- 입력 · [한 줄 입력](./components/input.md) · [비밀번호 입력](./components/password-field.md) · [여러 줄 입력](./components/text-area.md) · [선택 목록](./components/select.md) · [인증번호 입력](./components/input-otp.md)
- 탐색 · [탭](./components/tabs.md) · [하단 탭](./components/bottom-tab.md) · [경로 표시](./components/breadcrumbs.md) · [페이지 이동](./components/pagination.md) · [단계 표시](./components/stepper.md) · [아코디언](./components/accordion.md) · [명령 메뉴](./components/command.md)
- 피드백 · [토스트](./components/toast.md) · [알림](./components/alert.md) · [진행률](./components/progress-bar.md) · [측정값](./components/meter.md) · [스피너](./components/spinner.md) · [스켈레톤](./components/skeleton.md) · [빈 상태](./components/empty-state.md)
- 오버레이 · [모달](./components/modal.md) · [시트](./components/sheet.md) · [드롭다운](./components/dropdown.md) · [팝오버](./components/popover.md) · [툴팁](./components/tooltip.md)
- 정보 표현 · [아바타](./components/avatar.md) · [배지](./components/badge.md) · [카드](./components/card.md) · [목록](./components/list-view.md) · [타임라인](./components/timeline.md) · [캐러셀](./components/carousel.md) · [파일 트리](./components/file-tree.md)
- 도구와 반응 · [토글 버튼](./components/toggle-button.md) · [이모지 반응 버튼](./components/emoji-reaction-button.md) · [별점](./components/rating.md) · [도구 모음](./components/toolbar.md) · [크기 조절](./components/resizable.md)
- 폼과 편집 · [입력 묶음](./components/fieldset.md) · [검색 필드](./components/search-field.md) · [숫자 입력](./components/number-field.md) · [검색 선택](./components/combo-box.md) · [태그 묶음](./components/tag-group.md) · [파일 추가](./components/drop-zone.md) · [색상 선택](./components/color-picker.md) · [문서 편집](./components/rich-text-editor.md)
- 날짜와 시간 · [달력](./components/calendar.md) · [날짜 입력](./components/date-picker.md) · [시간 입력](./components/time-field.md)
- 숫자와 표 · [숫자 표시](./components/number-value.md) · [핵심 지표](./components/kpi.md) · [표](./components/table.md) · [데이터 그리드](./components/data-grid.md)
- 차트와 지도 · [선 차트](./components/line-chart.md) · [막대 차트](./components/bar-chart.md) · [원형 차트](./components/pie-chart.md) · [레이더 차트](./components/radar-chart.md) · [활동 기록](./components/github-contributions.md) · [지도](./components/map.md)

- 대화와 미디어 · [대화 메시지](./components/chat-message.md) · [마크다운](./components/markdown.md) · [실시간 답변](./components/streaming-text.md) · [메시지 입력](./components/prompt-input.md) · [작업 단계](./components/agent-progress.md) · [음성 입력](./components/speech-input.md) · [오디오 재생](./components/audio-player.md)

## 설계 항목과 진행 상태

1. **디자인 기준** — `/foundation`에서 17개 주제를 살펴봐요. 데이터 시각화에서 0과 누락된 값을 비교하고, 입력과 검증에서 잘못된 예약 인원을 수정해요. 토큰 검색에는 실제 색상 변수명과 조작에 쓰는 값이 함께 나와요.
2. **개별 명세** — 같은 그룹에 속한 모든 컴포넌트를 함께 검토해요. 각 항목의 조작과 명세를 확인하고 피드백을 반영한 뒤 다음 그룹으로 넘어가요.
3. **조합과 탐색** — 블록 39개와 조합 화면 7개에서 첫 입력부터 결과까지 흐름을 설계해요. 목록·검색·상세·예제·설치와 뒤로 가기에서 위치와 초점을 어떻게 복원할지도 정해요.
4. **설치와 교체 계획** — 공개 진입점, 의존성, 글꼴과 스타일, 설치본에서 재현할 과제를 연결해요. 기존 사용처를 대조해 보호할 파일과 교체 순서, 복구 방법, 누락과 위험을 정리해요.

후속 작업 순서는 따로 논의해요. 전체 명세와 교체 계획을 검토하고 구현 진행을 승인한 뒤 3단계로 넘어가요. [전체 단계와 승인 조건](../../renewal.md)
