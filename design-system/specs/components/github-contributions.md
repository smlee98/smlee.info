# GitHub Contributions · 날짜별 활동을 확인해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

하루의 활동량을 한 칸으로 나타내고, 일주일을 한 열로 묶어요. 홈의 활동 그래프처럼 12px 정사각형을 2px 간격으로 배치해요. 예시에서는 고정된 2024년 데이터를 사용해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `calendar.json`에서 `registry/radix-nova/ui/calendar.tsx`를 추출했어요. 최초 사본은 원본과 같은 9,160바이트이고 기존 공용 파일과 해시가 달라요. 날짜별 버튼과 주 단위 이동을 활동 그래프로 확장했어요. [사본](../../../src/features/smlee-comparison/controls/github-contributions.tsx) · [스타일](../../../src/features/smlee-comparison/controls/github-contributions.module.css) · [예시](../../../src/features/smlee-comparison/components/github-contributions-examples.tsx)

## 표시와 동작

- `days`는 날짜별 `date`, `count`, `level`을 받아요. 날짜는 YYYY-MM-DD 형식으로 전달해요. 활동량은 0부터 4까지 다섯 단계로 표시해요. 기록이 없는 날에는 사선을 그려요.
- `month`로 선택한 월의 칸과 합계를 강조해요. `selectedDate`와 `onDay`로 선택한 날짜를 외부에서 관리할 수 있어요. `compact`는 최근 14주만 보여줘요.
- 날짜를 가리키거나 누르면 날짜와 건수가 표시돼요. 선택한 날짜가 아래에 표시되는 예시에서는 다른 날짜를 살펴볼 때만 툴팁이 열려요. 위아래 방향키는 하루, 좌우 방향키는 한 주씩 이동해요. Enter로 날짜를 선택하고 Esc로 툴팁을 닫아요.

## 직접 확인하기

[GitHub Contributions](/components/view/github-contributions)에서 2월 27일의 기록 없음, 28일의 0건, 29일의 7건을 비교해요. 월을 바꾸면 연간 격자에서 해당 월을 찾아 표시해요.

## 설치본에서 확인할 일

좁은 화면에서 최신 날짜까지 가로로 이동하고 양 끝의 날짜와 건수가 잘리지 않는지 확인해요. 글자를 확대하거나 어두운 화면으로 바꿔도 다섯 단계와 사선이 구분돼요.
