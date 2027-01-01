# Modal · 확인하고 결정해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

현재 화면에서 확인하거나 편집할 내용이 있을 때 열어요. 삭제처럼 중요한 결정은 항목 이름과 결과를 알려주고 취소에 먼저 초점을 둬요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `dialog.json`과 `alert-dialog.json`에서 각각 `registry/radix-nova/ui/dialog.tsx`와 `registry/radix-nova/ui/alert-dialog.tsx`를 추출했어요. 최초 사본은 원본과 같은 4,492바이트와 5,670바이트예요. 기존 공용 파일과 해시가 달라 별도 사본에서 작업했어요.

[모달](../../../src/features/smlee-comparison/controls/modal.tsx) · [삭제 확인](../../../src/features/smlee-comparison/controls/alert-dialog.tsx) · [표시](../../../src/features/smlee-comparison/controls/panels.module.css) · [예시](../../../src/features/smlee-comparison/components/panel-examples.tsx)

## 표시와 동작

| 항목                                                    | 동작                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `Modal`, `open`, `onOpenChange`                         | 기본값은 닫힘이에요. 필요하면 열린 상태를 직접 관리해요.                                 |
| `ModalTrigger`, `ModalClose`                            | `asChild`로 버튼에 열기와 닫기 동작을 연결해요.                                          |
| `ModalContent`, `ModalTitle`, `ModalDescription`        | 본문과 제목, 설명을 연결해요. Esc나 바깥을 눌러 닫으면 열었던 버튼으로 초점이 돌아와요.  |
| `AlertDialog`, `AlertDialogCancel`, `AlertDialogAction` | 삭제 확인에서는 취소에 초점을 두고, 바깥을 눌러도 계속 열어 둬요. Esc는 취소로 처리해요. |

배경은 단색이고 모서리는 22px예요. 화면 가운데에서 최대 380px 너비로 열리고, 좁은 화면에서는 양쪽에 16px씩 여백을 둬요. 확인과 취소는 같은 높이의 버튼으로 표시해요. 긴 내용은 안에서 스크롤하고, 동작 줄이기를 켜면 바로 열고 닫아요.

## 직접 확인하기

1. [모달](/components/view/modal)에서 ‘저장 결과 보기’를 누르고 확인이나 Esc로 닫아요. Tab과 Shift+Tab으로 초점이 안에 머무는지 확인해요.
2. 제목을 편집하다 취소하면 저장한 제목을 다시 보여줘요. 공백만 입력하면 안내가 나타나고, 올바른 제목은 Enter로 저장할 수 있어요.
3. 초안을 삭제할 때 취소에 초점이 있는지 확인해요. 삭제를 확정한 뒤 ‘초안 복원’으로 되돌려요.

## 설치본에서 확인할 일

독립 프로젝트에서 확인, 제목 편집, 삭제를 각각 열어 봐요. 320·390·1440px에서 두 테마와 글자 200% 확대, 키보드 초점과 바깥 클릭, 닫힌 뒤 초점 복귀를 확인해요.
