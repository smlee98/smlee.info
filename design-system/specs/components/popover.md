# Popover · 필요한 정보를 가까이에서 확인해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

배송 시간을 확인하거나 알림을 바꿀 때처럼 현재 화면을 보면서 짧은 정보를 읽거나 설정을 조절할 때 써요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `popover.json`과 `hover-card.json`에서 각각 `registry/radix-nova/ui/popover.tsx`와 `registry/radix-nova/ui/hover-card.tsx`를 추출했어요. 최초 사본은 원본과 같은 2,395바이트와 1,540바이트예요. 기존 공용 파일은 두 원본과 각각 해시가 달라요. [팝오버](../../../src/features/smlee-comparison/controls/popover.tsx) · [미리보기](../../../src/features/smlee-comparison/controls/hover-card.tsx) · [스타일](../../../src/features/smlee-comparison/controls/floating.module.css) · [예시](../../../src/features/smlee-comparison/components/floating-examples.tsx)

## 입력과 표시

| 항목                                                   | 동작                                                 |
| ------------------------------------------------------ | ---------------------------------------------------- |
| `Popover`, `PopoverTrigger`                            | 버튼을 누르면 내용을 열고 다시 누르면 닫아요.        |
| `PopoverContent`, `PopoverTitle`, `PopoverDescription` | 팝오버의 이름을 지정하고 제목과 설명을 표시해요.     |
| `HoverCard`, `open`, `onOpenChange`                    | 소개를 미리 보여줘요. 터치에서는 이름을 눌러 열어요. |

팝오버는 단색 면을 쓰고 모서리를 14px로 둥글게 처리해요. 버튼과 8px, 화면 가장자리와 12px 간격을 둬요. 미리보기는 마우스를 올린 뒤 220ms 후에 열리고 영역을 벗어나면 140ms 후에 닫혀요.

## 직접 확인하기

1. `/components/view/popover`에서 배송 안내를 열고 바깥을 눌러 닫아요. Esc를 누르면 초점이 버튼으로 돌아와요.
2. 알림 설정을 열고 댓글 알림을 꺼요. 다시 열어도 선택이 유지돼요.
3. 이름에 마우스를 올리거나 Tab으로 초점을 옮겨요. 터치에서는 이름을 눌러 소개를 확인해요.

## 설치본에서 확인할 일

좁은 화면에서 제목과 설명이 잘리지 않고 스위치를 누를 수 있어야 해요. 두 테마에서 글자와 바탕의 대비를 확인하고 동작 줄이기에서 내용이 바로 표시되는지 살펴봐요.
