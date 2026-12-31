# Fieldset · 입력 항목 묶기

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

같은 주제의 항목을 묶고 공통 도움말을 제공해요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `field.json`에서 `registry/radix-nova/ui/field.tsx`를 추출했어요. 최초 사본 6,055바이트는 원본과 해시가 같고 기존 공용 파일과는 달라요. 범례와 도움말을 입력 묶음에 연결해요. [사본](../../../src/features/smlee-comparison/controls/fieldset.tsx) · [스타일](../../../src/features/smlee-comparison/controls/fieldset.module.css) · [예시](../../../src/features/smlee-comparison/components/form-examples.tsx)

## 표시와 동작

범례를 `legend`로 연결하고 `help`와 `error`는 `aria-describedby`로 읽어요. 비활성 그룹은 기존 선택을 유지해요.

그룹 제목은 1.125rem이고 입력 항목 간격은 12px이에요. 체크박스는 44px 조작 영역을 유지하면서 사각형의 왼쪽을 그룹 제목에 맞춰요. 오류 문구는 입력란 바로 아래에 표시해요.

## 직접 확인하기

[Fieldset](/components/view/fieldset)에서 새 댓글과 답글의 이름을 눌러 각각 선택해요. 작품 등록의 빈칸을 확인하고 제목만 채우면 제작 연도 오류만 남아요.

## 설치본에서 확인할 일

Tab으로 이동할 때 비활성 항목을 건너뛰고 개별 입력 오류를 해당 입력의 설명으로 읽는지 확인해요. 좁은 화면과 두 테마에서 입력과 안내가 잘리지 않는지 확인해요.
