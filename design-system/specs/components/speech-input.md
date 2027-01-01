# Speech Input · 음성으로 메모를 남겨요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

녹음을 시작하면 시간과 파형이 나타나요. 녹음을 끝내면 내용을 다시 듣고 메모에 추가할 수 있어요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `button.json`에서 `registry/radix-nova/ui/button.tsx`를 추출했어요. 최초 사본 3,405바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 버튼의 상태와 동작을 녹음 시작, 중지, 취소와 확정에 맞게 확장했어요. [사본](../../../src/features/smlee-comparison/controls/speech-input.tsx) · [스타일](../../../src/features/smlee-comparison/controls/speech-input.module.css) · [예시](../../../src/features/smlee-comparison/components/media-examples.tsx)

## 직접 확인하기

[Speech Input](/components/view/speech-input#example)에서 ‘샘플로 녹음’을 눌러 보세요. 마이크 없이도 녹음을 멈추고 재생하거나 취소할 수 있어요. 샘플을 끝까지 녹음하면 자동으로 재생 화면이 열려요.

- 기본 모드는 브라우저에서 음성을 녹음해요. 확정한 녹음은 `onAccept`로 전달해요. 예시에서는 이 화면을 떠나면 녹음이 사라져요.
- `mode="demo"`는 시작 버튼을 누르면 [음성 샘플](../../../public/smlee/samples/voice-memo.wav)을 불러와요. 중간에 멈추면 그 시점까지의 음성만 재생할 수 있어요.
- `mode="sample"`은 마이크 권한 없이 정해진 문장을 초안에 추가하는 흐름을 보여줘요. 기존 문장의 들여쓰기와 빈 줄을 유지하고 새 줄에 이어 써요.
- `mode="devices"`는 마이크 사용을 허용한 뒤 입력 장치를 선택할 수 있어요. 선택한 장치로 최대 1분까지 녹음해요. 마이크를 쓸 수 없을 때는 ‘샘플로 녹음’을 선택해요.

## 설치본에서 확인할 일

녹음 중 Esc를 눌러 취소하고 시작 버튼으로 초점이 돌아오는지 확인해요. 권한을 거절하거나 장치가 없을 때 다시 시도할 방법을 안내해요. 녹음을 종료하거나 화면을 떠나면 마이크 연결이 해제되는지 확인해요.
