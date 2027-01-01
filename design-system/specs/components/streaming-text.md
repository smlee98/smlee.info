# Streaming Text · 문장을 한 단어씩 보여줘요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

새로 나타난 단어들이 차례로 파란색에서 본문색으로 돌아와요. 작성 중에는 문장 끝에 커서가 따라와요. 중지하면 읽던 문장이 그대로 남아요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `item.json`에서 `registry/radix-nova/ui/item.tsx`를 추출했어요. 최초 사본 4,809바이트는 원본과 해시가 같아요. `ItemDescription`의 문단 구조를 사용해 단어와 줄바꿈을 순서대로 표시해요. [사본](../../../src/features/smlee-comparison/controls/streaming-text.tsx) · [스타일](../../../src/features/smlee-comparison/controls/streaming-text.module.css) · [예시](../../../src/features/smlee-comparison/components/message-examples.tsx)

## 직접 확인하기

`text`는 원문이고 `interval`은 단어가 나타나는 간격이에요. 기본값은 220밀리초예요. 원문이 바뀌면 새 문장을 처음부터 볼 수 있어요.

[Streaming Text](/components/view/streaming-text)에서 ‘다시 보기’를 눌러 한 단어씩 표시해요. 버튼에 초점이 있을 때 Esc를 눌러도 멈춰요. ‘계속’으로 읽던 자리에서 이어 보고, 표시 속도 예시에서 간격을 바꿔 보세요.

## 설치본에서 확인할 일

두 문단 사이의 빈 줄이 유지되는지 확인해요. 기기에서 움직임 줄이기를 켜면 글자색이 바뀌는 효과가 사라져요.
