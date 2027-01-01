# Agent Progress · 작업이 진행되는 단계를 살펴봐요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

여러 단계를 거치는 작업에서 어디까지 끝났고 다음에 무엇을 할지 보여줘요. 완료한 단계 수는 막대와 숫자로, 각 단계의 상태는 기호로 표시해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `collapsible.json`에서 `registry/radix-nova/ui/collapsible.tsx`를 추출했어요. 최초 사본은 원본과 같은 795바이트이고 기존 공용 파일과는 해시가 달라요. 펼치고 접는 영역을 단계별 세부 정보에 사용하고 [진행률](./progress-bar.md)과 연결했어요. [사본](../../../src/features/smlee-comparison/controls/agent-progress.tsx) · [스타일](../../../src/features/smlee-comparison/controls/agent-progress.module.css) · [예시](../../../src/features/smlee-comparison/components/composer-examples.tsx)

## 직접 확인하기

[Agent Progress](/components/view/agent-progress)에서 ‘기록 불러오기’를 눌러 읽은 책 수를 확인해요. 다음 단계로 이동하거나 중지한 곳에서 이어서 진행해요.

- `steps`에 단계별 제목과 설명을 넣어요. `completed`는 완료한 단계 수이고 `phase`로 현재 단계의 진행, 승인 대기, 중지, 실패 상태를 표시해요.
- 단계의 `detail`은 제목을 눌렀을 때 보여줘요. 승인 질문이나 오류 안내는 `notice`에 넣으면 해당 상태에서 버튼 위에 한 번만 보여요. 완료 후에는 `result`로 설명을 바꿀 수 있어요.
- `onAction`으로 사용자 선택을 받아 단계와 상태를 바꿔요. 일정을 공유하기 전에 참석자와 시간을 확인하고 승인하거나 거절해 보세요. 이 예시에서 실제 일정을 공유하지 않아요.
- 사진 분류가 실패하면 다시 시도해요. 사진을 고른 기록은 유지되고 실패한 단계가 진행 중으로 바뀌어요.

## 설치본에서 확인할 일

Tab으로 단계에 이동하고 Enter나 Space로 설명을 열고 닫아요. 단계에 마우스를 올리면 배경이 아이콘과 화살표보다 양옆으로 8px씩 넓어져요. 제목과 펼친 설명은 같은 위치에서 시작해요. 세 단계 중 두 단계가 끝났을 때 승인 요청을 거절해도 완료 수는 2로 유지돼요. 다시 요청해 승인하면 3으로 바뀌고 마지막 단계에는 완료 내용이 보여요.
