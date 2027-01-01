# Copy Button · 링크와 글을 복사해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

복사할 내용 가까이에 버튼을 놓고 ‘링크 복사’처럼 대상과 동작을 함께 알려요. 복사 후에는 체크 표시가 잠시 나타나요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `button.json`에서 `registry/radix-nova/ui/button.tsx`를 대조했어요. 최초 사본 3,405바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. [Button 사본](../../../src/features/smlee-comparison/controls/button.tsx)의 아이콘 크기와 조작 방식을 사용해요. [Copy Button](../../../src/features/smlee-comparison/controls/copy-button.tsx) · [스타일](../../../src/features/smlee-comparison/controls/copy-button.module.css) · [예시](../../../src/features/smlee-comparison/components/copy-button-examples.tsx)

## 복사와 결과 표시

| 항목        | 동작                                                                            |
| ----------- | ------------------------------------------------------------------------------- |
| `text`      | 줄바꿈을 포함한 원문을 복사해요. 빈 문자열이면 버튼을 잠가요.                   |
| `label`     | 아이콘 버튼의 이름으로 복사할 대상을 알려요.                                    |
| `targetRef` | 복사 권한이 없을 때 선택할 입력칸이나 원문 요소를 연결해요.                     |
| `size`      | 기본값은 `icon`이에요. 좁은 영역에는 `icon-sm`, 큰 조작부에는 `icon-lg`를 써요. |
| `disabled`  | 기본값은 `false`예요. 비활성일 때 입력을 막아요.                                |

성공하면 아이콘만 220ms 동안 변하고 동작 줄이기에서는 바로 바뀌어요. 결과는 2.4초 뒤에 사라져요. 여러 번 눌렀을 때는 마지막 요청의 결과만 보여줘요. 복사 도중 원문이 바뀌거나 화면에서 사라지면 늦게 도착한 결과는 무시해요.

공통 훅 `useCopyText`는 복사 동작과 결과를 반환해요. 복사가 차단되면 지정한 내용만 선택해 직접 복사하도록 안내해요. 선택할 요소가 없거나 선택이 실패하면 원문을 직접 선택하도록 알려요.

## 직접 확인하기

1. [링크 복사](/components/view/copy-button#example)에서 복사 버튼을 누른 뒤 주소를 붙여 넣어요. 체크 표시가 다시 복사 아이콘으로 바뀌는지 확인해요.
2. [코드 복사](/components/view/copy-button#usage)에서 복사를 차단하고 버튼을 눌러요. 언어 이름을 제외한 코드만 선택되는지 확인해요.
3. [답변 복사](/components/view/copy-button#navigation)에서 Enter나 Space로 복사해요. 답변 전체가 복사되고 버튼의 위치가 유지되는지 확인해요.

## 설치본에서 확인할 일

독립 프로젝트에서 버튼과 아이콘, 공통 훅과 스타일을 함께 확인해요. 밝은 화면과 어두운 화면, 좁은 화면, 키보드와 터치, 동작 줄이기에서 결과가 읽혀야 해요. 복사 권한을 거부하거나 요청이 늦게 끝나도 다른 원문이 선택되거나 오래된 결과가 표시되지 않아야 해요.
