# KPI · 이전 기간과 지표를 비교해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

방문자 수나 평균 대기 시간처럼 현재 수치와 이전 기간의 차이를 함께 보여줘요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `dashboard-01.json`에서 `registry/radix-nova/blocks/dashboard-01/components/section-cards.tsx`를 추출했어요. 최초 사본은 원본과 같은 5,590바이트예요. 같은 이름의 공용 파일은 없어요. 지표 이름, 수치와 비교 문구를 묶고 [Number Value](./number-value.md)로 현재값과 증감량을 표시해요. [사본](../../../src/features/smlee-comparison/controls/kpi.tsx) · [스타일](../../../src/features/smlee-comparison/controls/kpi.module.css) · [예시](../../../src/features/smlee-comparison/components/metric-examples.tsx)

## 표시와 동작

- `label`은 지표 이름, `value`는 현재값, `previous`는 비교 기준값이에요. `period`에는 지난주나 어제처럼 비교 기간을 적어요.
- [Badge](./badge.md)에 화살표와 증감량을 함께 표시해요. `better="up"`은 증가, `better="down"`은 감소를 개선으로 판단해요. 개선은 `success`, 악화는 `danger`, 변화 없음은 `neutral`을 써요. 보조 기술에도 방향과 개선 여부를 전달해요.
- 같은 값이면 ‘변화 없음’으로 표시해요. 이전 값이 0일 때도 단위가 있는 차이를 그대로 보여줘요.

- `trend`에는 날짜 이름과 수치를 시간순으로 넣어요. 두 개 이상의 유효한 값이 있으면 [작은 추이선](/components/view/kpi#sparkline)이 나타나요. 선을 가리키거나 누르면 그날의 값과 기준일 대비 변화량을 함께 보여줘요.

## 직접 확인하기## 직접 확인하기

[KPI](/components/view/kpi)에서 주간과 월간 방문자 수를 비교해요. 평균 대기 시간이 4분에서 6분으로 늘면 2분 증가하고, 6분에서 4분으로 줄면 2분 감소해요. 지표 묶음에서 오전과 오후의 상담 현황을 바꿔 보세요. 추이선에서 방향키로 날짜를 옮기고 Home과 End로 처음과 끝을 확인해요. Esc를 누르거나 초점을 옮기면 최근 값으로 돌아와요.

## 설치본에서 확인할 일

기간을 바꾸면 현재값, 비교 기간과 증감량이 함께 바뀌어요. 여러 지표를 나란히 놓을 때는 좁은 화면에서 한 열로 정렬하고 각 지표 이름과 비교 문구가 잘리지 않는지 확인해요.
