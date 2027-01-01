# Bar Chart · 항목별 크기를 비교해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

지점별 대출 권수처럼 여러 항목을 같은 기준으로 비교할 때 써요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `chart.json`에서 `registry/radix-nova/ui/chart.tsx`를 추출했어요. 최초 사본 10,521바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. `ChartContainer`와 `ChartTooltipContent`가 계열 이름과 색상을 공유해요. 차트는 SVG와 HTML로 그려요. [사본](../../../src/features/smlee-comparison/controls/chart.tsx) · [스타일](../../../src/features/smlee-comparison/controls/chart.module.css) · [예시](../../../src/features/smlee-comparison/components/cartesian-examples.tsx)

## 직접 확인하기

[Bar Chart](/components/view/bar-chart)에서 가로와 세로를 바꿔 보세요. 연남 지점의 대출 44권을 파란색으로 강조해요. 높은 순으로 바꾸면 연남이 첫 번째로 이동해요.

- `items`에 항목별 `label`과 `value`를 전달해요. `orientation`은 기본값 `vertical` 또는 `horizontal`을 사용해요. `highlight`에 강조할 항목 이름을 지정해요.
- 막대 끝에서 수치를 읽고 항목을 누르면 단위까지 확인해요. 0을 기준으로 양수는 위쪽이나 오른쪽으로, 음수는 아래쪽이나 왼쪽으로 뻗어요.
- `0`은 기준선에 숫자로 표시하고 `null`은 가로선으로 표시해요. 재고 변화에서 성수는 −3권, 연남은 0권, 가산은 값 없음으로 표시해요.

## 설치본에서 확인할 일

Tab으로 차트에 들어가 방향키로 항목을 옮겨요. Home과 End로 처음과 끝으로 이동하고 Esc로 수치를 닫아요. 밝은 화면과 어두운 화면에서 값의 부호, 항목 이름과 막대 방향을 대조해요. 확대하거나 정렬해도 항목과 수치가 맞는지 확인해요.
