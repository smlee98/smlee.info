# Chat Message · 질문과 답변을 한눈에 봐요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

오른쪽 말풍선에 질문을, 왼쪽에 답변을 배치해요. 답변에서 중요한 정보는 굵게 표시하고, 복사와 평가 버튼은 본문 아래에 둬요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `item.json`에서 `registry/radix-nova/ui/item.tsx`를 추출했어요. 최초 사본 4,809바이트는 원본과 해시가 같아요. `ItemGroup`으로 대화를 묶고 `Item`, `ItemContent`, `ItemActions`에 질문과 답변, 조작 버튼을 배치해요. [사본](../../../src/features/smlee-comparison/controls/chat-message.tsx) · [스타일](../../../src/features/smlee-comparison/controls/chat-message.module.css) · [예시](../../../src/features/smlee-comparison/components/message-examples.tsx)

## 직접 확인하기

질문을 `question`에, 답변을 `replies`에 한 개 이상 전달해요. 답변에 마크다운 서식을 쓸 수 있어요. `quote`는 질문 위에 인용할 문장이에요.

[Chat Message](/components/view/chat-message)에서 추천받은 출발 시간을 인용해 사진을 찍기 좋은 시간을 물어봐요. ‘답변 비교’에서 여의나루역에서 출발하는 세 코스를 살펴보고 평가를 남겨요. 다른 답변을 봤다가 돌아와도 평가가 유지돼요. 복사하면 현재 답변의 마크다운 원문을 가져와요.

[답변의 출처](/components/view/chat-message#sources)에서는 `sources`에 제목(`title`), 발췌문(`excerpt`), 원문 주소(`href`)를 담아요. 문장 끝의 `[1]`은 첫 번째 자료를 가리켜요. 같은 번호를 여러 번 써도 답변 아래 목록에는 한 번만 표시돼요. 번호를 누르면 발췌문을 읽고 원문을 새 창에서 열 수 있어요. [인용과 출처 목록](../../../src/features/smlee-comparison/controls/citation.tsx)

## 설치본에서 확인할 일

키보드로 평가 버튼을 두 번 눌러 선택하고 해제해요. 첫 답변에서 이전 버튼, 마지막 답변에서 다음 버튼이 비활성화되는지 확인해요.

마지막 인용 번호에서 Enter를 누른 뒤 Esc로 닫으면 해당 번호로 초점이 돌아와요. 코드 안의 `[1]`과 출처 목록에 없는 번호는 원문 그대로 표시돼요. 복사한 답변에 인용 번호가 남고 출처 목록은 제외되는지 확인해요.
