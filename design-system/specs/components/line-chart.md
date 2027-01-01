# Line Chart · 시간에 따른 변화를 읽어요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

요일별 방문과 신청처럼 이어지는 수치의 흐름을 살펴볼 때 써요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `chart.json`에서 `registry/radix-nova/ui/chart.tsx`를 추출했어요. 최초 사본 10,521바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. `ChartContainer`와 `ChartTooltipContent`가 계열 이름과 색상을 공유해요. 차트는 SVG와 HTML로 그려요. [사본](../../../src/features/smlee-comparison/controls/chart.tsx) · [스타일](../../../src/features/smlee-comparison/controls/chart.module.css) · [예시](../../../src/features/smlee-comparison/components/cartesian-examples.tsx)

## 직접 확인하기

[Line Chart](/components/view/line-chart)에서 수요일 방문 기록을 ‘0건’에서 ‘기록 없음’으로 바꿔요. 수요일에는 선이 끊기고, 0건인 목요일에는 기준선 위에 점이 남아요. 신청 건수와 나머지 요일의 방문 건수는 그대로예요.

- `labels`에 순서대로 기준을 넣고 `series`의 각 항목에 `label`과 `values`를 전달해요. `unit`의 기본값은 ‘건’이에요. 값이 없는 자리에 `null`을 넣어요.
- `mode="line"`은 첫 계열을 파란 선과 옅은 채움으로, 두 번째 계열을 가는 선과 빈 점으로 보여줘요. `area`는 계열별 영역을, `stack`은 누적한 영역을 표시해요. `mixed`는 첫 계열을 막대로, 나머지를 선으로 그려요.
- 요일을 누르거나 포인터를 올리면 해당 수치를 읽을 수 있어요. 누적 영역에서는 개별 값과 합계가 함께 표시돼요.

## 설치본에서 확인할 일

Tab으로 차트에 들어가 방향키로 요일을 옮겨요. Home과 End로 처음과 끝으로 이동하고 Esc로 수치를 닫아요. 누적 상태에서 수요일의 검색 26건과 추천 22건을 더해 48건이 나오는지 확인해요. 좁은 화면에서는 요일과 값이 겹치지 않는지 살펴봐요.
