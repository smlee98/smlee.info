# Number Value · 숫자와 단위를 함께 보여줘요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

금액, 방문자 수, 점수처럼 숫자의 자릿수와 단위를 정확히 보여줄 때 써요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `dashboard-01.json`에서 `registry/radix-nova/blocks/dashboard-01/components/section-cards.tsx`를 추출했어요. 최초 사본 5,590바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 지표의 숫자 표시를 분리해 금액과 단위, 자릿수 변화를 표현해요. [사본](../../../src/features/smlee-comparison/controls/number-value.tsx) · [스타일](../../../src/features/smlee-comparison/controls/number-value.module.css) · [예시](../../../src/features/smlee-comparison/components/metric-examples.tsx)

## 표시와 동작

- `value`는 천 단위로 구분해요. 음수는 부호를 붙이고 값이 없으면 ‘값 없음’으로 보여줘요.
- `unit`은 숫자 뒤에 붙여요. `currency`에 통화 코드를 지정하면 해당 통화 기호와 기본 소수 자릿수를 적용해요. `digits`로 자릿수를 직접 정할 수 있어요.
- `size="inline"`은 표와 본문에서 주변 글자 크기를 따라요. 대표 수치는 기본 크기, 지표는 `medium`을 사용해요.
- 기본값은 고정 표시예요. `motion="roll"`은 변한 숫자를 증감 방향으로 450ms 동안 움직여요. `count`는 2.5초 동안 목표값을 향해 바뀌고 `slot`은 바뀐 자리마다 왼쪽부터 차례로 멈춰요.

## 직접 확인하기

[Number Value](/components/view/number-value)에서 999원에 1원을 더하고 소수 둘째 자리를 선택해 1,000.00원을 확인해요. 방문자 수와 매출은 각각 숫자 세기와 자리별 전환으로 비교해요.

## 설치본에서 확인할 일

값이 바뀌는 도중 다시 값을 바꾸거나 동작 줄이기를 켜면 마지막 값으로 정리돼요. 최종값을 복사하면 숫자와 단위가 한 줄에 들어가요. 보조 기술은 중간 숫자를 건너뛰고 최종값을 읽어요.
