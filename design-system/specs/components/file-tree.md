# File Tree · 폴더를 따라 파일을 찾아요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

공연 자료에서 음향 폴더를 열고 최종 악보를 선택해요. 상위 폴더를 접어도 선택한 파일의 경로가 남아요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `collapsible.json`에서 `registry/radix-nova/ui/collapsible.tsx`를 추출했어요. 최초 사본은 원본과 같은 795바이트예요. 기존 공용 파일은 원본과 해시가 달라요. 폴더별 펼침과 접기를 지원하는 사본에 계층 탐색과 파일 선택을 연결했어요. [사본](../../../src/features/smlee-comparison/controls/file-tree.tsx) · [스타일](../../../src/features/smlee-comparison/controls/collections.module.css) · [예시](../../../src/features/smlee-comparison/components/collection-examples.tsx)

## 입력과 표시

| 항목                   | 동작                                                                           |
| ---------------------- | ------------------------------------------------------------------------------ |
| `nodes`, `parent`      | 각 항목의 ID와 상위 폴더 ID를 연결해요. 최상위 항목의 부모는 `null`이에요.     |
| `expanded`, `onExpand` | 열린 폴더의 ID를 관리해요.                                                     |
| `selected`, `onSelect` | 선택한 파일의 ID를 전달하고 전체 경로를 보여줘요.                              |
| `mode`                 | 기본값 `open`에서는 파일 내용을 함께 보여줘요. `choose`에서는 경로만 표시해요. |

행은 최소 48px 높이예요. 부모 폴더의 화살표 가운데에 맞춰 바로 아래 항목의 연결선을 그려요. 좁은 화면에서는 긴 경로를 줄바꿈해요.

## 직접 확인하기

1. `/components/view/file-tree`에서 음향 폴더를 열고 최종 악보를 선택해요. 경로와 내용을 읽어요.
2. 상위 폴더를 접었다 다시 열어 같은 파일이 선택돼 있는지 확인해요.
3. 빈 폴더와 접근 제한을 구분해요. 잠긴 폴더는 열리지 않아요.

## 설치본에서 확인할 일

위아래 방향키로 보이는 항목에 이동해요. 오른쪽 방향키로 폴더를 열고 첫 하위 항목에 이동해요. 왼쪽 방향키는 폴더를 접거나 상위 항목에 이동해요. Home과 End로 처음과 마지막 항목에 이동하고 Enter나 Space로 선택해요.
