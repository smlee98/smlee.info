# Tooltip · 아이콘의 기능을 알려줘요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

아이콘만 보고 뜻을 알기 어려울 때 짧은 설명을 보여줘요. 화면을 읽는 보조 기술도 기능을 알 수 있도록 아이콘에 이름을 붙여요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `tooltip.json`에서 `registry/radix-nova/ui/tooltip.tsx`를 추출했어요. 최초 사본은 원본과 같은 2,131바이트예요. 기존 공용 파일은 원본과 해시가 달라요. [툴팁](../../../src/features/smlee-comparison/controls/tooltip.tsx) · [스타일](../../../src/features/smlee-comparison/controls/floating.module.css) · [예시](../../../src/features/smlee-comparison/components/floating-examples.tsx)

## 입력과 표시

| 항목                                           | 동작                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| `TooltipProvider`, `delayDuration`             | 마우스를 올리면 기본 350ms 뒤 설명이 보여요.                     |
| `TooltipTrigger`, `aria-label`, `aria-pressed` | 아이콘에 이름과 선택 여부를 표시해요. 초점을 옮기면 바로 열려요. |
| `TooltipContent`, `side`                       | 기본 위치는 위쪽이에요. 공간이 부족하면 반대편에 표시해요.       |

아이콘을 누를 수 있는 영역은 최소 44×44px이에요. 툴팁은 기본 글자색을 배경에, 기본 배경색을 글자에 써요. 터치 화면에서 450ms 이상 누르면 설명만 보여요. 짧게 누르면 아이콘의 기능이 실행돼요.

## 직접 확인하기

1. `/components/view/tooltip`에서 북마크 아이콘에 마우스를 올리거나 Tab으로 이동해요. Esc로 설명을 닫아요.
2. 알림 아이콘 아래에 설명이 표시되는지 확인해요. 스크롤해서 여유 공간을 바꿔 보세요.
3. 목록에서 반복 재생 아이콘을 확인하고 카드를 눌러 상세 예시로 이동해요.

## 설치본에서 확인할 일

두 테마에서 툴팁 글자와 아이콘을 구분할 수 있어야 해요. 아이콘을 길게 눌렀다 떼도 선택이 바뀌지 않는지 확인해요. 스크롤하거나 바깥을 눌렀을 때는 설명이 닫혀요.
