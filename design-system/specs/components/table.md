# Table · 표로 내역을 비교해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

도서 구매 내역처럼 날짜와 금액을 나란히 비교하거나 여러 항목을 골라 합계를 확인할 때 써요. 셀을 직접 수정하려면 [Data Grid](./data-grid.md)를 사용해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `table.json`에서 `registry/radix-nova/ui/table.tsx`를 추출했어요. 최초 사본은 원본과 같은 2,422바이트예요. 기존 공용 파일과는 해시가 달라요. 표의 머리글과 행, 셀은 Data Grid에서도 함께 사용해요. [사본](../../../src/features/smlee-comparison/controls/table.tsx) · [스타일](../../../src/features/smlee-comparison/controls/table.module.css) · [예시](../../../src/features/smlee-comparison/components/table-examples.tsx)

## 정렬과 선택

- `Table`에 머리글과 본문, 바닥글을 구성해요. `DataTable`에는 `rows`와 `columns`를 전달해요. 열마다 `render`로 표시할 내용을 정하고 `sortBy`로 정렬 기준을 지정해요.
- 정렬 가능한 제목을 한 번 누르면 오름차순, 다시 누르면 내림차순으로 바뀌어요. 머리글의 화살표로 현재 순서를 확인해요. 금액은 오른쪽에 맞추고 숫자로 비교해요.
- `selected`에는 선택한 행의 ID를 담고 `onSelect`로 변경을 받아요. 전체 선택의 가로선은 일부 행만 선택했다는 뜻이에요. 선택한 책의 합계는 `footer`에 표시해요.

## 직접 확인하기

[Table](/components/view/table)에서 금액을 누르면 9,000원이 12,000원보다 먼저 보여요. 산책과 별빛을 선택한 뒤 날짜 순서를 바꿔도 합계는 21,000원이에요. 조회 기간을 10월로 바꾸면 빈 상태가 나타나고 11월에는 한 권을 볼 수 있어요.

## 설치본에서 확인할 일

Tab으로 열 제목과 체크박스를 오가고 Space로 정렬하거나 행을 선택해요. 정렬 후에 선택한 행과 합계가 유지되는지 확인해요. 좁은 화면에서 날짜와 금액이 겹치지 않는지, 길게 표시할 내용은 표 안에서 가로로 이동해 읽을 수 있는지 확인해요.
