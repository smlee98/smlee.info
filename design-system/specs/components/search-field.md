# Search Field · 음반 검색

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

제목이나 장르를 입력해 음반 목록을 좁혀요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `input-group.json`에서 `registry/radix-nova/ui/input-group.tsx`를 추출했어요. 최초 사본 5,253바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 검색어와 지우기 버튼을 묶고 완성된 검색어로 결과를 갱신해요. [사본](../../../src/features/smlee-comparison/controls/search-field.tsx) · [스타일](../../../src/features/smlee-comparison/controls/search-field.module.css) · [예시](../../../src/features/smlee-comparison/components/form-examples.tsx)

## 표시와 동작

`value`와 `onChange`로 입력을 관리하고 `onSearch`로 검색을 실행해요. `submitOnly`를 켜면 Enter를 누를 때 검색해요. `count`는 결과 수를 알려줘요.

검색 칸은 최소 48px이고 지우기 영역은 44px이에요. 검색어가 비어도 버튼 자리를 유지해요. 음반 제목과 장르를 나란히 보여주고 결과 수는 보조 기술에 알려요. 결과가 없으면 `SearchEmpty`로 다른 제목이나 장르를 검색하도록 안내해요.

## 직접 확인하기

[Search Field](/components/view/search-field)에서 ‘재즈’를 입력하면 ‘밤의 강’과 ‘새벽 산책’이 보여요. 지우기 버튼을 누르면 다섯 장이 다시 보이고 입력 칸에 초점이 돌아와요.

‘검색 결과가 없을 때’ 예시에서 ‘포크’를 입력하고 Enter를 눌러요. 검색어를 모두 지운 뒤 Esc를 누르면 다섯 장이 다시 보여요.

## 설치본에서 확인할 일

한글을 조합하는 동안 결과가 바뀌지 않고 조합이 끝나면 검색되는지 확인해요. 빈 결과에서 다른 검색어를 입력하고 Enter로 다시 검색해요. 좁은 화면과 두 테마에서 입력과 안내가 잘리지 않는지 확인해요.
