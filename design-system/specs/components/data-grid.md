# Data Grid · 표에서 값을 수정해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

여러 항목의 이름과 상태를 한눈에 살펴보고 필요한 셀에서 값을 바꿔요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `table.json`에서 `registry/radix-nova/ui/table.tsx`를 추출했어요. 최초 사본은 원본과 같은 2,422바이트이고 기존 공용 파일과 해시가 달라요. [표](./table.md)의 머리글과 행, [체크박스](./checkbox.md), [입력](./input.md), [배지](./badge.md)를 함께 써요. [사본](../../../src/features/smlee-comparison/controls/data-grid.tsx) · [스타일](../../../src/features/smlee-comparison/controls/data-grid.module.css) · [예시](../../../src/features/smlee-comparison/components/data-grid-examples.tsx)

## 셀 이동과 편집

- `rows`의 각 항목에 고유한 `id`와 `name`, `status`를 넣어요. `nameLabel`과 `statusLabel`로 열 제목을 바꾸고 `statusTone`으로 상태별 배지 색을 정해요.
- 이름을 누르거나 Enter 또는 F2를 눌러 편집해요. Enter로 확정하면 `onCommit`에 항목 ID와 새 이름을 전달해요. Esc를 누르거나 편집 중 다른 곳으로 초점을 옮기면 이전 이름으로 돌아가요.
- 상태 열은 읽기 전용이에요. `editable`을 끄면 이름도 읽기 전용으로 표시해요. `selectable`을 켜면 체크박스로 한 행씩 선택하거나 전체 선택할 수 있어요.
- 방향키로 셀 사이를 이동해요. Home과 End로 행의 양 끝에, Ctrl을 함께 누르면 표의 처음과 끝에 이동해요. 편집 중에는 방향키로 글자 사이를 이동해요.

## 직접 확인하기

[Data Grid](/components/view/data-grid)에서 카메라 이름을 바꾸고 Enter를 눌러요. 삼각대를 선택한 뒤 상태를 두 번 눌러 정렬 순서를 바꿔 보세요. 삼각대의 선택 표시가 유지돼요. 이름을 지우고 Enter를 누르면 셀 아래에 안내가 나타나요.

## 설치본에서 확인할 일

한글을 조합하는 중에 Enter를 눌러도 편집이 계속되는지 확인해요. 폭 320px에서 장비명에 초점을 두고 오른쪽 방향키를 누르면 체크박스와 장비명, 상태가 함께 보여요. 글자를 두 배로 키워도 편집 오류 안내를 읽을 수 있는지 확인해요. 밝은 화면과 어두운 화면에서 선택한 행과 편집 중인 셀을 구분해요.
