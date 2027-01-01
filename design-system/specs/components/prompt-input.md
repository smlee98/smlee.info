# Prompt Input · 메시지를 쓰고 파일을 첨부해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

여러 줄로 질문을 쓰거나 자료를 첨부할 때 써요. 입력창 아래에 첨부 버튼과 전송 버튼을 놓고, 답변을 준비하는 동안 전송 버튼을 중지 버튼으로 바꿔요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `input-group.json`에서 `registry/radix-nova/ui/input-group.tsx`를 추출했어요. 최초 사본은 원본과 같은 5,253바이트이고 기존 공용 파일과는 해시가 달라요. 입력 묶음의 여러 줄 입력과 아래쪽 보조 영역을 확장했어요. [사본](../../../src/features/smlee-comparison/controls/prompt-input.tsx) · [스타일](../../../src/features/smlee-comparison/controls/prompt-input.module.css) · [예시](../../../src/features/smlee-comparison/components/composer-examples.tsx)

## 직접 확인하기

[Prompt Input](/components/view/prompt-input)에서 제안 문구를 누르고 이어서 써 보세요. Enter로 전송하고 Shift와 Enter를 함께 누르면 줄을 바꿔요. 한글을 조합하는 동안에는 Enter로 메시지를 보내지 않아요.

- `initialText`로 초안을 채우고 `suggestion`으로 제안을 표시해요. `chooseMode`를 켜면 ‘간단히’와 ‘자세히’ 중 하나를 골라요.
- [후속 질문](/components/view/prompt-input#follow-up)에서는 `initialAnswer`로 앞선 답변을 보여주고 `followUps`에 질문을 담아요. 질문을 누르면 입력칸에 초안이 채워져요. 작성 중인 글이나 첨부 파일이 있으면 제안을 숨겨요.
- 클립 버튼으로 파일을 고르고 이름 옆의 X로 첨부를 해제해요. 같은 이름을 다시 고르면 나중에 선택한 파일을 사용해요.
- `onSend`는 메시지, 파일, 답변 방식과 중지 신호를 받아요. 답변을 준비하는 동안에는 초안과 첨부 파일을 읽기 전용으로 보여줘요. 응답을 중지하거나 전송에 실패하면 다시 편집할 수 있어요. 예시에서는 메시지와 파일을 외부로 보내지 않아요.

## 설치본에서 확인할 일

짧은 문장에 줄을 더하면 입력창이 높아지고, 최대 높이부터는 입력창 안에서 스크롤해요. 전송 버튼에 초점을 둔 채 응답을 받으면 입력칸으로 초점이 돌아와요. 응답을 기다리는 동안 다른 곳으로 이동하면 그 위치에 초점이 남아요. 첨부 파일을 포함한 메시지를 보내고 중지한 뒤, 응답 시간이 지나도 초안과 파일이 그대로 남는지 확인해요. 좁은 화면에서 파일 이름이 길어도 첨부 해제 버튼이 보여야 해요.

후속 질문을 키보드로 선택하면 입력칸에 초점이 와요. 초안을 수정하고 전송하기 전까지는 메시지가 발송되지 않아요. 초안을 지우면 다시 질문을 고를 수 있어요.
