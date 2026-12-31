# Number Field · 숫자 입력

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

수량, 예산, 무게를 범위와 단위에 맞춰 입력해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `input.json`에서 `registry/radix-nova/ui/input.tsx`를 추출했어요. 최초 사본 988바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 숫자 원문을 편집하고 값과 단위를 함께 표시해요. [사본](../../../src/features/smlee-comparison/controls/number-field.tsx) · [스타일](../../../src/features/smlee-comparison/controls/number-field.module.css) · [예시](../../../src/features/smlee-comparison/components/form-examples.tsx)

## 표시와 동작

`min`, `max`, `step`으로 허용 범위와 간격을 정해요. `value`는 확정한 값이에요. 입력을 마치면 `onChange`로 숫자를 전달해요. `showStepper`를 끄면 증감 버튼을 숨겨요.

수량 조절기는 숫자와 단위를 가운데 놓고 양쪽에 44px 증감 버튼을 둬요. 숫자는 기본 22px, 한 줄 높이는 30px이에요. 예산처럼 증감 버튼을 숨긴 입력 칸은 최소 48px 높이로 오른쪽에 정렬해요. 확정한 숫자는 천 단위로 쉼표를 넣어요.

값을 늘리면 숫자가 위로, 줄이면 아래로 450ms 동안 이동해요. 직접 입력하거나 동작 줄이기를 켜면 새 값이 바로 보여요. 입력 중에는 적은 그대로 보여주고 확정하면 간격에 맞춰 소수 자릿수를 유지해요. 0.5kg씩 조절할 때는 2를 입력해도 확정한 값은 2.0kg이에요.

## 직접 확인하기

[Number Field](/components/view/number-field)에서 99부에서 더하기를 누르면 100부가 돼요. 1199를 입력한 뒤 더하기를 누르면 1,200부가 되고 더하기 버튼이 잠겨요. 1.2kg은 0.5kg 간격에 맞지 않아 오류가 나타나요.

## 설치본에서 확인할 일

Enter나 초점 이동으로 확정하고 Esc로 마지막 확정값을 복원해요. 위아래 방향키로 한 단계씩 바꿔요. 끝값에 도달하면 입력 칸에 초점이 남는지 확인해요. 좁은 화면과 두 테마에서 입력과 안내가 잘리지 않는지 확인해요.
