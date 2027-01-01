# Calendar · 날짜와 기간을 골라요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

방문할 날을 정하거나 여행 기간처럼 시작일과 마지막 날을 함께 고를 때 써요. 날짜를 직접 입력할 때는 [Date Picker](./date-picker.md)를 사용해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `calendar.json`에서 `registry/radix-nova/ui/calendar.tsx`를 추출했어요. 최초 사본 9,160바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 프로젝트에 설치된 `date-fns`로 월별 날짜와 키보드 이동을 계산하고, 날짜 입력 팝오버에서도 같은 달력을 사용해요. [사본](../../../src/features/smlee-comparison/controls/calendar.tsx) · [스타일](../../../src/features/smlee-comparison/controls/calendar.module.css) · [예시](../../../src/features/smlee-comparison/components/calendar-examples.tsx)

## 표시와 동작

- 오늘은 숫자 아래에 점을 찍어요. 선택한 날은 단색 원으로, 기간은 양 끝을 잇는 옅은 띠로 표시해요. 다른 달의 날짜는 옅은 글자로 보여요.
- `selected`로 선택한 날짜를 표시하고 `onSelect`로 바뀐 날짜를 전달해요. `mode="range"`에서는 첫 번째 날짜에 `from`을, 두 번째 날짜에 `from`과 `to`를 전달해요. 거꾸로 골라도 이른 날이 시작일이에요.
- `min`과 `max`로 날짜 범위를 정하고 `disabled`로 휴무일을 지정해요. 선택할 수 없는 날짜는 줄을 그어 표시해요. 기간 안에 휴무일이 있으면 시작일을 유지하고 마지막 날을 다시 고르도록 안내해요.
- 달력은 일요일부터 7열로 배치해요. 한 달은 여섯 주로 표시하고 목록에서는 선택한 날짜가 있는 앞 두 주를 보여줘요.

## 직접 확인하기

1. [Calendar](/components/view/calendar)에서 1월 6일 대신 8일을 선택해 보세요. 양쪽 화살표로 달을 넘기고, 연도와 월을 눌러 다른 달로 바로 이동해요.
2. 여행 기간에서 1월 17일과 13일을 순서대로 누르면 13일부터 17일까지 연결돼요. 같은 날을 두 번 누르면 하루만 선택돼요.
3. 관람일에서 월요일을 누르면 기존 날짜가 유지돼요.

## 설치본에서 확인할 일

방향키로 하루나 한 주씩 이동하고 Home과 End로 그 주의 처음과 끝을 확인해요. Page Up과 Page Down으로 한 달씩, Shift를 함께 눌러 한 해씩 이동해요. Enter나 Space로 날짜를 선택해요. 연도 입력 중 Esc를 눌렀을 때 월 제목으로 초점이 돌아오는지 확인해요. 윤년의 2월 29일과 연말을 넘는 기간도 살펴봐요.
