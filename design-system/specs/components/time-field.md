# Time Field · 시각 입력

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

알림이나 예약 시간을 시와 분으로 나눠 입력해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `input.json`에서 `registry/radix-nova/ui/input.tsx`를 추출했어요. 최초 사본 988바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 숫자 입력을 시와 분으로 나누고 오전·오후 전환을 추가했어요. [사본](../../../src/features/smlee-comparison/controls/time-field.tsx) · [스타일](../../../src/features/smlee-comparison/controls/time-field.module.css) · [예시](../../../src/features/smlee-comparison/components/time-field-examples.tsx)

## 표시와 동작

`value`와 `onChange`는 24시간 형식의 `HH:mm` 문자열을 사용해요. `hourCycle`을 12로 설정하면 오전·오후 버튼이 보여요. 오전 12시는 `00:00`, 오후 12시는 `12:00`으로 저장해요.

`min`과 `max`로 시간 범위를 정하고 `minuteStep`으로 분 간격을 지정해요. 15분 간격은 매시 0분, 15분, 30분, 45분을 선택할 수 있어요. 범위를 벗어나면 입력값을 유지하고 아래에 수정 방법을 알려줘요.

시나 분을 눌러 두 자리를 선택해요. 왼쪽과 오른쪽 방향키로 자리를 옮기고 위아래 방향키로 값을 바꿔요. Enter를 누르거나 초점을 옮기면 값을 확정해요. Esc를 누르면 마지막 확정값으로 돌아가요.

## 직접 확인하기

[Time Field](/components/view/time-field)에서 오전 9시 30분의 오전을 눌러 오후 9시 30분으로 바꿔요. 상담 예약에서는 10시 15분의 분을 선택해 위쪽 방향키를 누르면 10시 30분이 돼요. 10시 20분을 입력하면 15분 단위로 입력하라는 안내가 나타나요.

## 설치본에서 확인할 일

오전 11시 59분에 분을 한 번 늘리면 정오가 되고 오후 11시 59분 다음은 자정이에요. 예약 가능한 마지막 시간에는 더 늘어나지 않아요. 두 테마와 좁은 화면에서 선택한 자리와 오류 메시지를 확인해요.
