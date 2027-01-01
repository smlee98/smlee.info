# Spinner · 대기 중인 작업을 표시해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

시간을 예측하기 어려운 작업에 써요. 진행한 양을 알면 [Progress Bar](./progress-bar.md), 여러 항목의 자리를 먼저 보여줄 때는 [Skeleton](./skeleton.md)을 써요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `spinner.json`에서 `registry/radix-nova/ui/spinner.tsx`를 추출했어요. 최초 사본 559바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 상태 역할과 접근 가능한 이름을 유지하고 원호와 점의 모양, 크기와 표시 시점을 추가했어요. [사본](../../../src/features/smlee-comparison/controls/spinner.tsx) · [스타일](../../../src/features/smlee-comparison/controls/spinner.module.css) · [예시](../../../src/features/smlee-comparison/components/spinner-examples.tsx)

## 표시와 동작

- `variant`는 회전하는 원형 `ring`과 순서대로 떠오르는 점 세 개 `dots`를 지원해요. 기본값은 `ring`이에요.
- `size`에 따라 `sm`은 18px, 기본 `md`는 28px, `lg`는 42px로 표시해요.
- `delay`는 표시하기 전 대기 시간이에요. 기본값은 0ms예요. 작업이 먼저 끝나면 표시를 제거해서 잠깐 깜빡이지 않게 해요.
- `aria-label`로 어떤 작업이 진행 중인지 알려요. 같은 안내를 이미 제공하면 `aria-hidden`으로 중복 낭독을 막아요.

## 직접 확인하기

[모양과 크기](/components/view/spinner#example)에서 두 형태를 비교해요. [입력 중 자동 저장](/components/view/spinner#usage)에서 문서 제목을 바꾸면 180ms 뒤에 대기 표시가 나타나요. 저장은 화면에서만 재현해요. [결과만 새로고침](/components/view/spinner#navigation)에서는 조회하는 동안 예약 시간이 들어갈 자리가 유지돼요.

## 설치본에서 확인할 일

입력을 이어서 바꾸면 마지막 입력에 대한 결과만 표시돼요. 새로고침을 연달아 눌러도 요청이 겹치지 않아요. 동작 줄이기를 켜면 회전과 점의 이동이 멈추고 결과는 그대로 갱신돼요.
