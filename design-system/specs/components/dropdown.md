# Dropdown · 파일에 필요한 작업을 골라요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

파일을 고정하거나 보관할 때처럼 한 대상에 여러 작업이 있을 때 써요. 정렬 기준처럼 한 가지 선택을 유지할 때는 선택한 항목에 체크 표시를 붙여요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `dropdown-menu.json`과 `context-menu.json`에서 각각 `registry/radix-nova/ui/dropdown-menu.tsx`와 `registry/radix-nova/ui/context-menu.tsx`를 추출했어요. 최초 사본은 원본과 같은 9,537바이트와 9,007바이트예요. 기존 공용 파일은 두 원본과 각각 해시가 달라요. [메뉴](../../../src/features/smlee-comparison/controls/dropdown.tsx) · [상황별 메뉴](../../../src/features/smlee-comparison/controls/context-menu.tsx) · [스타일](../../../src/features/smlee-comparison/controls/floating.module.css) · [예시](../../../src/features/smlee-comparison/components/floating-examples.tsx)

## 입력과 표시

| 항목                                               | 동작                                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `DropdownMenu`, `open`, `onOpenChange`             | 더보기 버튼의 클릭과 키보드 입력을 같은 열림 상태에 연결해요.                       |
| `DropdownMenuItem`, `onSelect`, `disabled`         | 선택하면 작업을 실행하고 닫아요. 보관 중에는 고정할 수 없어요.                      |
| `DropdownMenuRadioGroup`, `value`, `onValueChange` | 한 가지 기준을 선택하고 이름과 체크 표시를 함께 바꿔요.                             |
| `ContextMenuTrigger`, `ContextMenuContent`         | 오른쪽 클릭이나 길게 누른 위치 옆에 열어요. 더보기 버튼에서도 같은 작업을 실행해요. |

항목 높이는 최소 44px, 바깥 모서리는 14px이에요. 화면 가장자리에서 12px을 띄워요. 좁은 화면에서는 누른 지점 옆에 남은 폭을 사용하고 긴 이름은 줄을 바꿔요.

## 직접 확인하기

1. `/components/view/dropdown`에서 영수증을 고정한 뒤 보관해요. 파일 이름 옆의 핀이 보관 아이콘으로 바뀌고 복원하면 아이콘이 사라져요.
2. 정렬 기준을 바꾼 뒤 다시 열어 체크 표시를 확인해요. 방향키로 이동하고 Enter나 Space로 선택해요.
3. 여행 계획 파일을 길게 눌러 메뉴를 열어요. Esc로 닫으면 더보기 버튼에 초점이 돌아와요.

## 설치본에서 확인할 일

밝은 화면과 어두운 화면에서 메뉴 위치와 키보드 조작을 확인해요. 320px 화면에서 글자를 200%로 키우고 파일 이름의 왼쪽, 가운데, 오른쪽을 길게 눌러요. 메뉴의 양쪽 끝이 화면 안에 들어오고 모든 항목을 선택할 수 있어야 해요.
