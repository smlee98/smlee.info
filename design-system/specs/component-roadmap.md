# 컴포넌트 그룹별 설계와 진행 현황

[설계 목록](./README.md) · [전체 단계와 승인 조건](../../renewal.md)

현재 2단계에서는 [컴포넌트 목록](/components)에서 미리보기를 둘러보고, 카드를 눌러 상세 화면에서 예시를 조작하고 코드를 확인해요. **기본 조작부터 차트와 지도까지 열두 그룹의 화면 61개를 확인했어요.**

대화와 미디어 7개를 검토하고 있어요. 열세 그룹의 화면을 모두 준비했어요. 여러 줄 입력인 `text-area`는 기존 `input`의 하위 예시예요. 한 줄 입력과 편집 방식이 달라 별도 화면으로 분리했어요. Link는 Button 상세의 링크 예시로 함께 살펴봐요. **69개 컴포넌트를 68개 화면**에서 볼 수 있어요.

## 그룹별로 확인해요

`/components?q=피드백`처럼 검색창에 그룹 이름을 그대로 입력하면 그 그룹의 미리보기만 볼 수 있어요. [피드백 그룹 6개 보기](/components?q=피드백)

같은 그룹에 속한 항목을 한 번에 살펴봐요. 각 컴포넌트마다 목록의 미리보기, 상세 예시와 명세를 준비하고 키보드·터치, 좁은 화면, 밝은 화면과 어두운 화면에서 검수해요. 그룹별로 피드백을 반영한 뒤 다음 그룹으로 넘어가요.

- **입력**에서는 [한 줄 입력](./components/input.md), [여러 줄 입력](./components/text-area.md), [선택 목록](./components/select.md), [인증번호 입력](./components/input-otp.md)을 확인했어요. 네 자리 인증번호는 좁은 화면에서도 각 칸이 정사각형을 유지해요.
- **탐색**에서는 [탭](./components/tabs.md), [하단 탭](./components/bottom-tab.md), [경로 표시](./components/breadcrumbs.md), [페이지 이동](./components/pagination.md), [단계 표시](./components/stepper.md), [아코디언](./components/accordion.md), [명령 메뉴](./components/command.md)를 확인했어요.
- **피드백**에서는 [토스트](./components/toast.md), [알림](./components/alert.md), [진행률](./components/progress-bar.md), [측정값](./components/meter.md), [스켈레톤](./components/skeleton.md), [빈 상태](./components/empty-state.md)를 확인했어요.
- **[오버레이](/components?q=오버레이)**에서는 [모달](./components/modal.md) · [시트](./components/sheet.md) · [드롭다운](./components/dropdown.md) · [팝오버](./components/popover.md) · [툴팁](./components/tooltip.md)의 열기와 닫기, 초점 복귀를 확인했어요.
- **[정보 표현](/components?q=정보%20표현)**에서는 [아바타](./components/avatar.md) · [배지](./components/badge.md) · [카드](./components/card.md) · [목록](./components/list-view.md) · [타임라인](./components/timeline.md) · [캐러셀](./components/carousel.md) · [파일 트리](./components/file-tree.md)의 표시 방식과 선택 동작을 확인했어요.
- **[도구와 반응](/components?q=도구와%20반응)**에서는 [토글 버튼](./components/toggle-button.md) · [이모지 반응 버튼](./components/emoji-reaction-button.md) · [별점](./components/rating.md) · [도구 모음](./components/toolbar.md) · [크기 조절](./components/resizable.md)의 입력과 상태 변화를 확인했어요.
- **[폼과 편집](/components?q=폼과%20편집)**에서는 [입력 묶음](./components/fieldset.md) · [검색 필드](./components/search-field.md) · [숫자 입력](./components/number-field.md) · [검색 선택](./components/combo-box.md) · [태그 묶음](./components/tag-group.md) · [파일 추가](./components/drop-zone.md) · [색상 선택](./components/color-picker.md) · [문서 편집](./components/rich-text-editor.md)의 입력과 오류 복구를 확인했어요.
- **[날짜와 시간](/components?q=날짜와%20시간)**에서는 [달력](./components/calendar.md) · [날짜 입력](./components/date-picker.md) · [시간 입력](./components/time-field.md)의 단일 날짜와 기간 선택, 입력 오류, 시간 형식과 간격을 확인했어요.
- **[숫자와 표](/components?q=숫자와%20표)**에서는 [숫자 표시](./components/number-value.md) · [핵심 지표](./components/kpi.md) · [표](./components/table.md) · [데이터 그리드](./components/data-grid.md)의 숫자 전환, 기간별 비교, 정렬과 행 선택, 셀 편집을 확인했어요.
- **[차트와 지도](/components?q=차트와%20지도)**에서는 [선 차트](./components/line-chart.md) · [막대 차트](./components/bar-chart.md) · [원형 차트](./components/pie-chart.md) · [레이더 차트](./components/radar-chart.md) · [활동 기록](./components/github-contributions.md) · [지도](./components/map.md)의 수치와 선택 표시를 확인했어요.
- **[대화와 미디어](/components?q=대화와%20미디어)**에서는 [대화 메시지](./components/chat-message.md) · [마크다운](./components/markdown.md) · [실시간 답변](./components/streaming-text.md) · [메시지 입력](./components/prompt-input.md) · [작업 단계](./components/agent-progress.md) · [음성 입력](./components/speech-input.md) · [오디오 재생](./components/audio-player.md)의 표시와 조작을 살펴봐요. 메시지, 첨부 파일과 녹음은 외부로 전송하지 않아요.

## 13개 그룹

기존 69개 항목은 그대로 다뤄요. `text-area`는 따로 열고 `link`는 `button` 안에서, 목록 선택은 `list-view` 안에서 확인해요.

| 순서 | 그룹          | 상세 화면 주소의 마지막 부분                                                                                                 | 화면 수 | 상태      |
| ---- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------: | --------- |
| 01   | 기본 조작     | `button` · `switch` · `slider`                                                                                               |       3 | 확인 완료 |
| 02   | 선택          | `checkbox` · `radio-group` · `segment`                                                                                       |       3 | 확인 완료 |
| 03   | 입력          | `input` · `text-area` · `select` · `input-otp`                                                                               |       4 | 확인 완료 |
| 04   | 탐색          | `tabs` · `bottom-tab` · `breadcrumbs` · `pagination` · `stepper` · `accordion` · `command`                                   |       7 | 확인 완료 |
| 05   | 피드백        | `toast` · `alert` · `progress-bar` · `meter` · `skeleton` · `empty-state`                                                    |       6 | 확인 완료 |
| 06   | 오버레이      | `modal` · `sheet` · `dropdown` · `popover` · `tooltip`                                                                       |       5 | 확인 완료 |
| 07   | 정보 표현     | `avatar` · `badge` · `card` · `list-view` · `timeline` · `carousel` · `file-tree`                                            |       7 | 확인 완료 |
| 08   | 도구와 반응   | `toggle-button` · `emoji-reaction-button` · `rating` · `toolbar` · `resizable`                                               |       5 | 확인 완료 |
| 09   | 폼과 편집     | `fieldset` · `search-field` · `number-field` · `combo-box` · `tag-group` · `drop-zone` · `color-picker` · `rich-text-editor` |       8 | 확인 완료 |
| 10   | 날짜와 시간   | `calendar` · `date-picker` · `time-field`                                                                                    |       3 | 확인 완료 |
| 11   | 숫자와 표     | `number-value` · `kpi` · `table` · `data-grid`                                                                               |       4 | 확인 완료 |
| 12   | 차트와 지도   | `line-chart` · `bar-chart` · `pie-chart` · `radar-chart` · `github-contributions` · `map`                                    |       6 | 확인 완료 |
| 13   | 대화와 미디어 | `chat-message` · `markdown` · `streaming-text` · `prompt-input` · `agent-progress` · `speech-input` · `audio-player`         |       7 | 검토 중   |

13번째 **대화와 미디어** 그룹은 [assistant-ui Elements](https://www.assistant-ui.com/elements)를 주요 참고 자료로 삼아요. 마크다운 표시는 09 **폼과 편집**의 [Rich Text Editor](./components/rich-text-editor.md)에서 [Markdown Text](https://www.assistant-ui.com/elements/markdown-text)를 먼저 참고해요. 대화의 답변과 마크다운 문서도 같은 `MarkdownText`로 제목, 본문, 인용문과 표를 표시해요.

## 컴포넌트 설계 이후

1. 블록 39개와 조합 화면 7개에서 어떤 컴포넌트를 함께 쓰는지 정리해요. 첫 입력부터 결과까지의 흐름, 오류에서 돌아오는 방법, 뒤로 가기와 초점 복원도 설계해요.
2. 전체 명세와 설치·교체 계획을 대조해 누락된 항목과 위험을 정리해요. 구현 범위를 검토하고 승인을 받은 뒤 3단계로 넘어가요.
3. 승인한 범위의 컴포넌트와 설치본을 구현하고 실제 사용처에서 동작을 검수해요. 각 그룹에서 정한 기준을 실제 사용처와 대조해 `/foundation`의 17개 주제와 설치본의 값과 동작을 맞춰요.
