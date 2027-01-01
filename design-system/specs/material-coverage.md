# 컴포넌트별 유리 효과 검토

[설계 순서](./README.md) · [적용 원칙](./material.md)

기본형의 스위치와 음량 슬라이더는 조작 중 손잡이만 유리로 바뀌어요. 하단 탭은 `/foundations/compare/bottom-tab`에서 두 배경을 비교한 뒤 **A · 기본 배경**으로 정했어요. 분할 선택은 알림 설정 예제와 `/components/view/segment`에서 조작 중에만 선택 표시가 유리로 바뀌어요.

[피드백 그룹 6개](/components?q=피드백)는 단색 면을 사용해요. 진행률과 측정값은 손잡이 없이 막대와 숫자로 읽고, 스켈레톤은 내용이 들어갈 자리만 표시해요. 토스트, 알림, 빈 상태는 결과와 다음 행동이 잘 읽히도록 구성해요.

## 블록과 조합 화면에서 쓰는 곳

현재 블록 39개와 조합 화면 7개 중 10곳에서 스위치, 슬라이더 또는 분할 선택을 직접 사용해요. 아래 링크는 현재 사용처를 가리켜요. 제안한 효과는 해당 컨트롤의 손잡이나 선택 표시에만 한정해요.

| 현재 사용처                                                                   | 조작 대상                                          | 설계에서 확인할 점                                                |
| ----------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| [알림 설정](../../src/features/smlee/blocks/block-notifications/view.tsx)     | 분할 선택으로 채널 이동, 스위치로 주제별 알림 변경 | 채널을 바꾼 뒤에도 각 주제의 켜짐 상태와 저장 전 변경을 확인해요. |
| [사용량 알림](../../src/features/smlee/blocks/block-usage-limit/view.tsx)     | 수신 스위치와 알림 기준 슬라이더                   | 알림을 끌 때 조절 중인 손잡이 표시가 남지 않는지 확인해요.        |
| [프로필 편집](../../src/features/smlee/blocks/block-edit-profile/view.tsx)    | 확대·가로·세로 슬라이더                            | 세 손잡이 중 조작하는 하나만 변하는지 확인해요.                   |
| [화면 설정](../../src/features/smlee/blocks/block-appearance/view.tsx)        | 화면 모드 분할 선택                                | 테마가 바뀌는 순간에도 선택한 글자가 읽혀야 해요.                 |
| [기록 필터](../../src/features/smlee/blocks/block-conditions/view.tsx)        | 저장한 필터 분할 선택                              | 이름 뒤에 ‘수정 중’이 붙어도 선택 표시가 글자와 맞아야 해요.      |
| [전환 과정](../../src/features/smlee/blocks/block-funnel/view.tsx)            | 기기별 보기 분할 선택                              | 비교 항목이 추가되거나 사라지면 선택 표시의 위치를 다시 맞춰요.   |
| [알림함](../../src/features/smlee/blocks/block-inbox/view.tsx)                | 알림 분류 선택                                     | 읽지 않은 개수가 바뀌어도 글자와 숫자가 겹치지 않아야 해요.       |
| [답변 비교](../../src/features/smlee/blocks/block-answer-comparison/view.tsx) | 답변 보기 분할 선택                                | 선택한 답변과 실제 내용이 일치하는지 확인해요.                    |
| [요금제 선택](../../src/features/smlee/blocks/block-plans/view.tsx)           | 월간·연간 결제 주기 선택                           | 표시가 이동할 때 요금과 주기가 서로 어긋나지 않아야 해요.         |
| [대화 작업실](../../src/features/smlee/screens/block-conversations.tsx)       | 대화 주제 분할 선택                                | 주제를 전환해도 진행 중인 답변이 원래 대화에 남는지 확인해요.     |

하단 탭은 [음악 메뉴 예제](../../src/features/smlee/examples/bottom-tab.tsx)에서 확인할 수 있어요. 블록이나 조합 화면에서 직접 쓰는 곳은 없어요. 화면 설정의 [색상 조절](../../src/features/smlee/components/color-picker/source.tsx)과 [오디오 재생 위치](../../src/features/smlee/components/audio-player/source.tsx)는 각자 범위 입력을 사용해요. 음량 슬라이더의 효과를 그대로 옮기기 전에 색과 시간 표시가 가려지는지 검토해야 해요.

## 기존 컴포넌트 69개와 현재 상세 화면 71개

링크는 Button, 목록 선택은 List View에서 함께 확인해요. 여러 줄 입력은 별도 상세로 분리했어요. [비밀번호 입력](./components/password-field.md), [복사 버튼](./components/copy-button.md), [스피너](./components/spinner.md)를 추가했어요.

각 이름을 누르면 현재 예제 파일이 열려요. 오른쪽은 기본형을 바탕으로 검토할 제안이에요.

### 누르기와 선택

| 컴포넌트                                                                             | 제안                                                                                   |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| [button](../../src/features/smlee/examples/button.tsx)                               | 저장·처리·완료는 버튼 면과 글자, 기호로 구분해요.                                      |
| [toggle-button](../../src/features/smlee/examples/toggle-button.tsx)                 | 북마크를 저장하면 아이콘을 채워 선택 상태를 표시해요.                                  |
| [emoji-reaction-button](../../src/features/smlee/examples/emoji-reaction-button.tsx) | 내가 선택한 반응은 테두리로 구분하고 반응 수를 함께 보여줘요.                          |
| [checkbox](../../src/features/smlee/examples/checkbox.tsx)                           | 체크 표시와 일부 선택 표시를 또렷하게 유지해요.                                        |
| [radio-group](../../src/features/smlee/examples/radio-group.tsx)                     | 선택한 항목 안의 점으로 한 가지 선택을 표시해요.                                       |
| [switch](../../src/features/smlee/examples/switch.tsx)                               | **비교 화면에서 확인했어요.** 조작 중 손잡이만 유리로 바뀌고 놓으면 흰색으로 돌아와요. |
| [slider](../../src/features/smlee/examples/slider.tsx)                               | **비교 화면에서 확인했어요.** 음량 손잡이만 조작 중에 변해요. 채움은 단색을 유지해요.  |
| [rating](../../src/features/smlee/examples/rating.tsx)                               | 0.5점씩 선택해요. 가리킨 부분은 윤곽으로, 확정한 점수는 노란색 채움과 숫자로 보여줘요. |

### 입력과 편집

| 컴포넌트                                                                   | 제안                                                                            |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [fieldset](../../src/features/smlee/examples/fieldset.tsx)                 | 그룹 제목 아래 도움말을 두고 오류는 해당 입력란 아래에 표시해요.                |
| [input](../../src/features/smlee/examples/input.tsx)                       | 입력면을 단정하게 유지하고 초점과 오류를 선으로 구분해요.                       |
| [search-field](../../src/features/smlee/examples/search-field.tsx)         | 검색어를 지울 때도 입력 폭을 유지하고 결과 수를 알려줘요.                       |
| [number-field](../../src/features/smlee/examples/number-field.tsx)         | 숫자는 오른쪽으로 정렬하고 단위의 위치는 유지해요. 끝값에서 해당 버튼을 잠가요. |
| [input-otp](../../src/features/smlee/examples/input-otp.tsx)               | 입력한 자리와 수정할 자리를 구분할 수 있게 해요.                                |
| [select](../../src/features/smlee/examples/select.tsx)                     | 현재 값과 열린 목록의 선택 표시를 분명하게 유지해요.                            |
| [combo-box](../../src/features/smlee/examples/combo-box.tsx)               | 입력 중인 글자와 후보 목록의 강조 표시를 구분해요.                              |
| [tag-group](../../src/features/smlee/examples/tag-group.tsx)               | 태그 이름을 수정하고 삭제할 수 있어요.                                          |
| [drop-zone](../../src/features/smlee/examples/drop-zone.tsx)               | 점선 안에 허용 조건과 파일 선택 버튼을 두고 파일별 검사 결과를 보여줘요.        |
| [rich-text-editor](../../src/features/smlee/examples/rich-text-editor.tsx) | 편집면은 평평하게 유지하고 서식 도구의 배치만 별도 검토해요.                    |
| [color-picker](../../src/features/smlee/examples/color-picker.tsx)         | 색상 영역과 색조, 불투명도를 조절하고 색상 코드로 현재 색을 확인해요.           |

### 시간과 이동

| 컴포넌트                                                         | 제안                                                                                                              |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [calendar](../../src/features/smlee/examples/calendar.tsx)       | 오늘과 선택한 날짜, 기간을 단색 표시로 구분해요. [설계 명세](./components/calendar.md)                            |
| [date-picker](../../src/features/smlee/examples/date-picker.tsx) | 날짜 입력과 달력 선택을 같은 기준으로 읽을 수 있게 해요. [설계 명세](./components/date-picker.md)                 |
| [time-field](../../src/features/smlee/examples/time-field.tsx)   | 시·분과 선택한 자리가 구별되도록 숫자를 선명하게 보여줘요. [설계 명세](./components/time-field.md)                |
| [bottom-tab](../../src/features/smlee/examples/bottom-tab.tsx)   | **기본 배경으로 정했어요.** 끌 때도 바탕은 단색이에요. 선택 표시만 유리로 떠오르고 놓으면 평평한 캡슐로 돌아와요. |
| [segment](../../src/features/smlee/examples/segment.tsx)         | **조작 중에만 선택 표시를 유리로 보여줘요.** 단색 바탕과 글자의 가독성을 유지해요.                                |
| [tabs](../../src/features/smlee/examples/tabs.tsx)               | 선택한 탭은 밑줄이나 단색으로 채운 배경으로 구분해요. [탭 명세](./components/tabs.md)                             |
| [breadcrumbs](../../src/features/smlee/examples/breadcrumbs.tsx) | 현재 위치와 돌아갈 수 있는 상위 경로를 글자로 구분해요. [경로 표시 명세](./components/breadcrumbs.md)             |
| [pagination](../../src/features/smlee/examples/pagination.tsx)   | 현재 페이지 번호와 이동 버튼을 구분해요. [페이지 이동 명세](./components/pagination.md)                           |
| [stepper](../../src/features/smlee/examples/stepper.tsx)         | 완료한 단계와 현재 단계를 기호와 글자로 구별해요.                                                                 |
| [accordion](../../src/features/smlee/examples/accordion.tsx)     | 펼침 기호와 설명의 노출로 상태를 보여줘요.                                                                        |
| [link](../../src/features/smlee/examples/link.tsx)               | 문장 속 링크는 글자와 초점 표시로 구분해요.                                                                       |
| [command](../../src/features/smlee/examples/command.tsx)         | 검색어와 명령, 단축키를 한눈에 읽을 수 있게 해요.                                                                 |

### 오버레이와 피드백

| 컴포넌트                                                           | 제안                                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| [dropdown](../../src/features/smlee/examples/dropdown.tsx)         | 항목 이름과 선택 표시가 잘 보이도록 메뉴 배경을 단색으로 유지해요.  |
| [modal](../../src/features/smlee/examples/modal.tsx)               | 결정할 내용과 실행 버튼을 단색 면에 놓고 배경을 어둡게 해요.        |
| [sheet](../../src/features/smlee/examples/sheet.tsx)               | 아래나 옆에서 열리는 시트의 본문을 단색 면에 놓아요.                |
| [popover](../../src/features/smlee/examples/popover.tsx)           | 버튼 가까이에서 설명과 옵션을 읽을 수 있도록 단색 배경을 써요.      |
| [tooltip](../../src/features/smlee/examples/tooltip.tsx)           | 짧은 설명은 글자와 대비되는 단색 배경에 놓아요.                     |
| [toast](../../src/features/smlee/examples/toast.tsx)               | 결과 문구와 되돌리기 버튼을 즉시 구분할 수 있게 해요.               |
| [alert](../../src/features/smlee/examples/alert.tsx)               | 오류 원인과 해결 방법을 읽기 쉬운 면에 놓아요.                      |
| [progress-bar](../../src/features/smlee/examples/progress-bar.tsx) | 완료 비율을 단색 막대와 숫자로 보여줘요. 조절 손잡이는 두지 않아요. |
| [meter](../../src/features/smlee/examples/meter.tsx)               | 남은 양과 초과량을 막대와 수치로 구별해요.                          |
| [skeleton](../../src/features/smlee/examples/skeleton.tsx)         | 내용이 들어올 자리를 옅은 단색 면으로 표시해요.                     |
| [empty-state](../../src/features/smlee/examples/empty-state.tsx)   | 빈 이유와 다음 행동이 먼저 읽히도록 여백을 둬요.                    |

### 콘텐츠와 도구

| 컴포넌트                                                     | 제안                                                                                     |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [card](../../src/features/smlee/examples/card.tsx)           | 자료 요약과 보관 버튼의 경계를 분명하게 유지해요.                                        |
| [resizable](../../src/features/smlee/examples/resizable.tsx) | 경계선을 움직이면 각 영역 안에 해당 비율을 표시해요.                                     |
| [toolbar](../../src/features/smlee/examples/toolbar.tsx)     | 실행 취소와 다시 실행은 현재 문서에서 가능한 작업만 활성화해요.                          |
| [avatar](../../src/features/smlee/examples/avatar.tsx)       | 프로필 이미지와 이름의 윤곽을 유지해 참여자를 구별해요.                                  |
| [badge](../../src/features/smlee/examples/badge.tsx)         | 작은 숫자와 상태 문구가 읽히도록 단색 면을 써요.                                         |
| [carousel](../../src/features/smlee/examples/carousel.tsx)   | 그림 위에 단색 버튼을 놓고 현재 순서는 숫자와 미리보기 아래 선으로 표시해요.             |
| [list-view](../../src/features/smlee/examples/list-view.tsx) | 선택한 행을 구분하면서 이름과 부가 정보의 정렬을 유지해요.                               |
| [file-tree](../../src/features/smlee/examples/file-tree.tsx) | 들여쓰기와 펼침 기호로 폴더의 깊이를 보여줘요.                                           |
| [map](../../src/features/smlee/examples/map.tsx)             | 지도 위의 조작 버튼은 위치와 배경 대비를 따로 검토해요. [설계 명세](./components/map.md) |
| [timeline](../../src/features/smlee/examples/timeline.tsx)   | 사건의 순서와 변경 이유를 선과 글자로 구분해요.                                          |

### 숫자와 데이터

| 컴포넌트                                                                           | 제안                                                                                         |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [number-value](../../src/features/smlee/examples/number-value.tsx)                 | 금액과 단위의 자릿수를 정확히 읽을 수 있게 해요. [설계 명세](./components/number-value.md)   |
| [kpi](../../src/features/smlee/examples/kpi.tsx)                                   | 기간별 값과 증감 기호를 나란히 비교할 수 있게 해요. [설계 명세](./components/kpi.md)         |
| [table](../../src/features/smlee/examples/table.tsx)                               | 정렬 표시와 선택한 행을 구분해 표의 가독성을 지켜요. [설계 명세](./components/table.md)      |
| [data-grid](../../src/features/smlee/examples/data-grid.tsx)                       | 편집 중인 셀과 선택 영역은 선과 채움으로 구분해요. [설계 명세](./components/data-grid.md)    |
| [line-chart](../../src/features/smlee/examples/line-chart.tsx)                     | 추세선과 관측값이 빠진 구간을 구별해요. [설계 명세](./components/line-chart.md)              |
| [bar-chart](../../src/features/smlee/examples/bar-chart.tsx)                       | 막대 길이와 수치가 같은 기준으로 읽히게 해요. [설계 명세](./components/bar-chart.md)         |
| [pie-chart](../../src/features/smlee/examples/pie-chart.tsx)                       | 조각의 경계와 비율을 명확히 표시해요. [설계 명세](./components/pie-chart.md)                 |
| [radar-chart](../../src/features/smlee/examples/radar-chart.tsx)                   | 기준선과 비교할 영역이 겹쳐도 구분되도록 해요. [설계 명세](./components/radar-chart.md)      |
| [github-contributions](../../src/features/smlee/examples/github-contributions.tsx) | 날짜별 활동량을 칸의 색과 수치로 보여줘요. [설계 명세](./components/github-contributions.md) |

### 대화와 미디어

| 컴포넌트                                                               | 제안                                                                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [chat-message](../../src/features/smlee/examples/chat-message.tsx)     | 질문과 답변을 정렬과 말풍선으로 구별해요. [설계 명세](./components/chat-message.md)                                                   |
| [markdown](../../src/features/smlee/examples/markdown.tsx)             | 문서 편집기의 미리보기와 같은 글자 크기와 간격을 써요. [설계 명세](./components/markdown.md)                                          |
| [streaming-text](../../src/features/smlee/examples/streaming-text.tsx) | 새로 나타난 단어는 강조색에서 본문색으로 바뀌어요. [설계 명세](./components/streaming-text.md)                                        |
| [prompt-input](../../src/features/smlee/examples/prompt-input.tsx)     | 첨부와 전송은 아이콘으로 구분해요. 전송 버튼은 응답을 기다리는 동안 중지 버튼으로 바뀌어요. [설계 명세](./components/prompt-input.md) |
| [agent-progress](../../src/features/smlee/examples/agent-progress.tsx) | 진행률과 단계별 상태를 막대, 기호와 문구로 표시해요. [설계 명세](./components/agent-progress.md)                                      |
| [speech-input](../../src/features/smlee/examples/speech-input.tsx)     | 녹음 중에는 경과 시간과 입력 신호를 표시해요. [설계 명세](./components/speech-input.md)                                               |
| [audio-player](../../src/features/smlee/examples/audio-player.tsx)     | 파형을 단색으로 표시하고 재생한 구간을 구분해요. [설계 명세](./components/audio-player.md)                                            |
