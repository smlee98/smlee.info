# Rich Text Editor · 마크다운으로 글을 써요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

문단 형식에서 제목과 인용문을 고르고 글머리, 번호, 할 일 목록을 만들어요. 선택한 단어에 굵게, 기울임, 취소선, 코드를 적용할 수 있어요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `textarea.json`에서 `registry/radix-nova/ui/textarea.tsx`를 추출했어요. 최초 사본은 원본과 같은 862바이트예요. 기존 공용 파일은 원본과 해시가 달라요. 마크다운 원문을 입력하고 미리보기에서 서식을 확인할 수 있게 했어요. 도구 모음은 [MDXEditor 공식 데모](https://mdxeditor.dev/editor/demo)의 버튼 배치를 참고했어요. 미리보기와 읽기 전용 문서는 [Markdown Text](../../../src/features/smlee-comparison/controls/markdown-text.tsx)로 표시해요. 제목, 본문, 목록과 표의 간격은 [assistant-ui Markdown Text](https://www.assistant-ui.com/elements/markdown-text)를 참고했어요. [사본](../../../src/features/smlee-comparison/controls/rich-text-editor.tsx) · [스타일](../../../src/features/smlee-comparison/controls/rich-text-editor.module.css) · [예시](../../../src/features/smlee-comparison/components/editing-examples.tsx)

## 작성과 미리보기

- `value`는 마크다운 문자열이에요. 작성 중 변경된 문자열은 `onChange`로 전달해요.
- `initialPreview`를 켜면 미리보기부터 시작해요. `readOnly`는 도구 없이 문서만 보여줘요.
- 작성 화면에는 문법이 그대로 보여요. 미리보기에서는 제목, 목록, 표, 링크와 글자 서식을 렌더링해요. HTML은 실행하지 않고 이미지는 대체 문구로 표시해요.
- 미리보기와 읽기 전용 문서의 코드 블록에는 언어와 복사 버튼이 보여요. 긴 줄은 가로로 이동해 읽어요. 복사가 차단되면 선택된 코드를 직접 복사해요.
- 오른쪽 코드 아이콘으로 작성하고 눈 아이콘으로 미리 봐요. 좁은 화면에서는 굵게와 더보기를 표시해요. 다른 서식과 실행 취소, 다시 실행은 더보기에서 선택해요.

## 직접 확인하기

1. [마크다운 작성](/components/view/rich-text-editor)에서 ‘바람’을 선택해 굵게를 눌러요. 작성에는 `**바람**`이 보이고 미리보기에서는 글자가 굵어져요.
2. 공연 일정의 작성 화면에서 날짜를 바꿔요. Ctrl 또는 Command와 Z를 함께 누르면 이전 내용으로 돌아가고 Shift도 함께 누르면 다시 실행해요.
3. 읽기 전용 문서에서 필요한 문장을 선택해 복사해요.

## 설치본에서 확인할 일

두 편집기를 번갈아 수정하고 각 문서의 이력이 독립적인지 확인해요. 한글 조합을 마친 뒤 실행 취소하고, 작성과 미리보기를 오가며 선택한 범위가 유지되는지 살펴봐요.
