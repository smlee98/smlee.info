# Markdown · 문장에 구조를 더해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

제목과 목록으로 읽는 순서를 잡고, 인용문과 표로 일정의 조건과 시간을 구분해요.

## 사용처

[Rich Text Editor](./rich-text-editor.md)의 미리보기와 [Chat Message](./chat-message.md)의 답변이 같은 `MarkdownText`를 사용해요. `value`에 마크다운 원문을 전달해요. 독립 문서에서는 `paper`를 켜면 본문 주변에 여백과 테두리가 생겨요. [본문](../../../src/features/smlee-comparison/controls/markdown-text.tsx) · [스타일](../../../src/features/smlee-comparison/controls/markdown-text.module.css) · [코드 블록](../../../src/features/smlee-comparison/controls/markdown-code.tsx) · [예시](../../../src/features/smlee-comparison/components/message-examples.tsx)

## 직접 확인하기

[Markdown](/components/view/markdown)에서 준비물의 체크 표시를 확인해요. 체크는 문서에 적힌 완료 상태를 보여줘요. 코드 블록에서는 오른쪽의 복사 버튼으로 코드만 가져와요.

## 설치본에서 확인할 일

좁은 화면에서 표와 긴 코드를 가로로 이동해 끝까지 읽어요. 본문에 HTML을 입력해도 태그가 실행되지 않고, 이미지는 대체 텍스트로 표시돼요.
