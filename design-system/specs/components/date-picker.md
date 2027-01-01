# Date Picker · 날짜 입력

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

날짜를 직접 입력하거나 달력에서 골라요. 기간을 정할 때는 시작일과 종료일을 함께 확인해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `popover.json`에서 `registry/radix-nova/ui/popover.tsx`를 추출했어요. 최초 사본은 원본과 같은 2,395바이트예요. 기존 공용 파일과는 해시가 달라요. [달력](./calendar.md)과 [팝오버](./popover.md), [입력](./input.md) 사본을 조합해 날짜를 입력하고 선택할 수 있게 했어요. [사본](../../../src/features/smlee-comparison/controls/date-picker.tsx) · [스타일](../../../src/features/smlee-comparison/controls/date-picker.module.css) · [예시](../../../src/features/smlee-comparison/components/date-picker-examples.tsx)

## 날짜와 기간

- `value`에는 현지 날짜를 담아요. 날짜를 확정하면 `onChange`로 전달해요. 비운 뒤 확정하면 `undefined`를 전달해요.
- 숫자 8자리나 `YYYY-MM-DD` 형식으로 입력해요. Enter를 누르거나 입력 영역을 벗어나면 확정하고 Esc를 누르면 이전 값으로 돌아가요.
- `mode="range"`에서는 시작일과 종료일을 함께 입력해요. 달력에서 두 날짜를 고르고 적용하면 기간이 확정돼요. 취소하거나 바깥을 누르면 기존 날짜를 유지해요.
- 기간을 고를 때는 종료일 입력 칸 옆에 달력을 열어요. 화면 높이가 부족하면 날짜만 스크롤하고 취소와 적용은 아래에 계속 보여줘요.
- `min`, `max`, `disabled`는 입력과 달력에서 같은 날짜를 제한해요. 잘못된 날짜는 입력 아래에서 알려줘요.

## 직접 확인하기

[Date Picker](/components/view/date-picker)에서 20270120을 입력해 방문일을 바꿔요. 숙박 기간을 1월 15~18일로 고르고 취소하면 2박 3일이 유지돼요. 같은 기간을 적용하면 3박 4일로 바뀌어요. 예약일에는 2028년 2월 30일을 입력한 뒤 29일로 고쳐 보세요.

## 설치본에서 확인할 일

달력을 열었을 때 선택한 날에 초점이 놓이는지 확인해요. 방향키로 날짜를 옮겨 Enter로 선택해요. 달력에서 Esc를 누르면 입력값이 유지되고 초점이 달력 버튼으로 돌아와요. 좁은 화면에서 시작일과 종료일이 세로로 놓이고 오류가 잘리지 않는지 확인해요.
