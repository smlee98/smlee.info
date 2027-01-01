# Toggle Button · 선택 상태를 바꿔요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

북마크처럼 같은 버튼을 눌러 선택하고 해제할 때 써요. 선택해도 버튼의 이름과 위치는 유지해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `toggle.json`에서 `registry/radix-nova/ui/toggle.tsx`를 추출했어요. 최초 사본은 원본과 같은 1,835바이트예요. 기존 공용 파일과 해시가 달라 별도 사본에서 작업했어요.

[사본](../../../src/features/smlee-comparison/controls/toggle-button.tsx) · [표시](../../../src/features/smlee-comparison/controls/reactions.module.css) · [예시](../../../src/features/smlee-comparison/components/reaction-examples.tsx)

필터는 같은 배포 항목을 [FilterChip](../../../src/features/smlee-comparison/controls/filter-chip.tsx)으로 한 번 더 복사했어요. 수정 전 사본은 1,835바이트이고 원본과 SHA-256 값이 같아요. [필터 스타일](../../../src/features/smlee-comparison/controls/filter-chip.module.css)에서 선택한 조건에 파란 면과 X를 표시해요.

## 표시와 동작

| 항목                         | 동작                                                                                                                                                                                                  |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ToggleButton`, `icon`       | 기호를 22px로 표시하고 누르는 영역은 최소 44px로 확보해요.                                                                                                                                            |
| `pressed`, `onPressedChange` | 선택 여부를 `aria-pressed`로 알려요. 선택하면 기호가 바로 채워지고 190ms 동안 살짝 커졌다 돌아와요. 해제하면 원래 모양으로 돌아오며 150ms 동안 가볍게 움직여요. 저장에 실패하면 이전 선택을 유지해요. |
| `disabled`                   | 기존 상태는 보여주고 조작과 키보드 초점 이동은 막아요.                                                                                                                                                |

[필터 선택과 해제](/components/view/toggle-button#filter)에서는 조건마다 `pressed`와 `onPressedChange`를 연결해요. 강의 목록은 선택한 조건을 모두 만족하는 항목만 보여줘요. 조건을 한 번 더 누르면 그 조건만 해제되고 왼쪽 초기화 버튼을 누르면 모든 조건이 해제돼요.

## 직접 확인하기

1. [북마크](/components/view/toggle-button)를 누르고 Space로 해제해요.
2. 내 글과 공유 글을 눌러 비활성 상태를 확인해요.
3. ‘무료’와 ‘실습’을 선택하면 ‘화면 배치하기’만 보여요. ‘자막’까지 선택하면 결과가 비어요. Space로 ‘자막’을 해제한 뒤 초기화하면 강의 세 개가 다시 보여요.

## 설치본에서 확인할 일

독립 프로젝트에서 밝은 화면과 어두운 화면, 320·390·1440px와 글자 200% 확대를 확인해요. 키보드와 터치로 같은 결과를 얻는지 확인하고 동작 줄이기로도 선택 상태를 구분해요.
