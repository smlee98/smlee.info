# Radar Chart · 여러 항목의 점수를 비교해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

같은 기준으로 평가한 다섯 가지 항목을 한눈에 살펴봐요. 개편 전후의 점수나 실제 점수와 목표를 같은 축에서 비교할 수 있어요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `chart.json`에서 `registry/radix-nova/ui/chart.tsx`를 추출했어요. 최초 사본 10,521바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 공통 차트의 항목 정보와 툴팁을 사용하고 다섯 축과 점수를 SVG로 표시해요. [사본](../../../src/features/smlee-comparison/controls/radar-chart.tsx) · [스타일](../../../src/features/smlee-comparison/controls/polar.module.css) · [예시](../../../src/features/smlee-comparison/components/polar-examples.tsx)

## 점수와 비교 기준

- `label`은 차트 이름이고 `axes`에는 다섯 항목을 순서대로 넣어요. `series`에는 한두 개의 평가 결과를 담아요. 각 결과는 이름과 축 순서에 맞춘 점수 배열로 구성해요.
- `max`의 기본값은 5예요. 점수는 0부터 만점까지 입력해요. 항목 수나 점수 범위가 맞지 않으면 빈 상태를 안내해요.
- 첫 번째 결과는 파란 실선과 둥근 점으로, 비교 대상은 회색 점선과 사각형으로 보여줘요. 축이나 항목 이름을 눌러 두 점수를 함께 확인할 수 있어요. 작은 미리보기는 `compact`로 구성해요.

## 직접 확인하기

[Radar Chart](/components/view/radar-chart)에서 디자인을 선택하면 개편 후 5점과 개편 전 2점을 확인할 수 있어요. 평가 기준을 5점에서 3점으로 바꾼 뒤 가격을 눌러 보세요. 가격은 3점으로 목표를 충족해요.

## 설치본에서 확인할 일

Tab으로 들어가 방향키와 Home, End로 항목을 옮겨요. Esc로 수치를 닫으면 범례와 만점이 다시 보여요. 글자를 확대해도 선택한 항목의 점수가 잘리지 않고, 범례와 툴팁이 바뀌어도 목표 버튼의 위치가 유지되는지 확인해요.
