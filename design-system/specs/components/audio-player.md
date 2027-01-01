# Audio Player · 원하는 구간을 들어요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

재생 위치와 전체 길이를 함께 보여줘요. 이미 들은 구간은 파란색으로 표시해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `slider.json`에서 `registry/radix-nova/ui/slider.tsx`를 추출했어요. 최초 사본 1,873바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 슬라이더의 트랙과 손잡이를 시간 탐색에 맞게 바꿨어요. [사본](../../../src/features/smlee-comparison/controls/audio-player.tsx) · [스타일](../../../src/features/smlee-comparison/controls/audio-player.module.css) · [예시](../../../src/features/smlee-comparison/components/media-examples.tsx)

## 직접 확인하기

[Audio Player](/components/view/audio-player)에서 빗소리를 재생하고 파형 가운데를 눌러 12초 지점으로 옮겨 보세요. 재생 속도는 0.5배부터 2배까지 선택할 수 있어요.

- `source`에 녹음이나 파일을 `Blob`으로 전달해요. 예시의 빗소리는 브라우저에서 생성해요.
- `peaks`에 구간별 크기를 0부터 1까지 전달하면 파형을 그려요. 파일에서 파형 정보가 없으면 막대로 표시해요.
- `speed`는 재생 속도 선택을, `filePicker`는 기기에서 파일을 고르는 버튼을 보여줘요.
- 1초보다 짧은 녹음은 재생 위치와 전체 길이를 0.1초 단위로 표시해요. 제목 옆에 속도를 표시할 공간이 부족하면 속도 선택을 재생 막대 아래로 옮겨요.

## 설치본에서 확인할 일

재생 위치에 초점을 두고 오른쪽이나 위쪽 방향키로 1초 앞으로, 왼쪽이나 아래쪽 방향키로 1초 뒤로 이동해요. Home과 End로 처음과 끝을 확인해요. 좁은 화면에서도 시간과 속도 선택이 겹치지 않는지, 파일을 바꾸거나 화면을 나가면 이전 소리가 멈추는지 살펴봐요.
