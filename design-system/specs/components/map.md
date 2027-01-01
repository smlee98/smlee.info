# Map · 지도에서 장소를 찾아요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기)

공원 안에서 장소의 위치와 주변 길을 함께 살펴봐요. 예시의 약도는 가상의 공원을 그린 그림이에요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `aspect-ratio.json`에서 `registry/radix-nova/ui/aspect-ratio.tsx`를 추출했어요. 최초 사본은 원본과 같은 274바이트예요. 같은 이름의 공용 파일은 없어요. 고정 비율 안에 약도와 위치 표시를 배치하고 지역 선택과 빈 상태를 연결해요. [사본](../../../src/features/smlee-comparison/controls/map.tsx) · [스타일](../../../src/features/smlee-comparison/controls/map.module.css) · [예시](../../../src/features/smlee-comparison/components/map-examples.tsx)

## 표시와 동작

- `regions`에 지역명과 장소 목록을 전달해요. 각 장소에는 고유한 `id`, `name`, 왼쪽과 위에서부터의 상대 위치 `x`, `y`를 지정해요. 지도 비율은 5:3이에요.
- `showList`를 켜면 장소 이름을 아래에 나란히 표시해요. 목록이나 지도에서 고른 장소를 양쪽에서 강조하고 `onSelect`로 전달해요.
- Tab으로 장소 사이를 이동하고 Enter나 Space로 선택해요. 지역을 바꾸면 이전 선택이 초기화돼요.

## 직접 확인하기

[Map](/components/view/map)에서 다리를 선택한 뒤 지도와 목록의 표시를 비교해요. 숲길공원으로 바꾸면 빈 상태가 나타나요. 강변공원을 선택해 쉼터와 정원을 찾아보세요.

## 설치본에서 확인할 일

좁은 화면에서 마커와 이름이 겹치거나 잘리지 않는지 확인해요. 어두운 화면에서도 물길과 산책로를 구분할 수 있고, 동작 줄이기를 켜면 마커가 바로 바뀌어요.
