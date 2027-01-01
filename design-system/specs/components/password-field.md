# Password Field · 비밀번호를 확인하고 입력해요

[설계 목록](../README.md) · [공통 기준](../common-standards.md) · [직접 확인하기](#직접-확인하기) · [설치 검수](#설치본에서-확인할-일)

로그인하거나 새 비밀번호를 정할 때 사용해요. 처음에는 입력한 값을 가리고 눈 모양 버튼으로 잠시 확인할 수 있어요.

## 원본과 사용처

고정 리비전 `8055a12f462788f008bf5d746c9c6a585f552b29`의 radix-nova 배포 항목 `input.json`과 `button.json`에서 `registry/radix-nova/ui/input.tsx`와 `registry/radix-nova/ui/button.tsx`를 대조했어요. 최초 사본은 각각 988바이트와 3,405바이트로 원본과 해시가 같아요. 공용 파일은 두 원본과 해시가 달라요.

[Input](../../../src/features/smlee-comparison/controls/input.tsx)과 [Button](../../../src/features/smlee-comparison/controls/button.tsx)을 조합해 표시를 전환해요. [Password Field](../../../src/features/smlee-comparison/controls/password-field.tsx) · [스타일](../../../src/features/smlee-comparison/controls/password-field.module.css) · [예시](../../../src/features/smlee-comparison/components/password-field-examples.tsx)

## 입력과 표시

| 항목                                | 동작                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `autoComplete`                      | 기본값은 `current-password`예요. 새 비밀번호를 정할 때는 `new-password`로 알려요.                |
| `value`, `defaultValue`, `onChange` | 외부에서 값을 관리하거나 초기값만 지정해요. 값을 바꿀 때 입력 이벤트를 전달해요.                 |
| `error`                             | 오류를 입력칸 아래에 표시하고 기존 설명과 함께 연결해요. 값을 가리거나 표시하는 방식은 유지해요. |
| `readOnly`, `disabled`              | 읽기 전용은 보기 전환을 허용해요. 비활성은 값을 가리고 입력과 전환을 모두 막아요.                |

입력칸 높이는 최소 48px이고 눈 모양 버튼은 44px이에요. 입력 중에 버튼을 누르면 선택 범위와 커서를 유지해요. Tab으로 버튼에 이동해 Enter나 Space를 누르면 버튼에 초점이 남아요. 예시의 길이 검사는 입력칸을 벗어날 때 시작해요. 실제 서비스의 입력 조건은 호출부에서 정해요.

## 직접 확인하기

1. [비밀번호 표시](/components/view/password-field#example)에서 글자 일부를 선택하고 눈 모양 버튼을 두 번 눌러요. 값과 선택 범위가 유지되는지 확인해요.
2. [새 비밀번호 입력](/components/view/password-field#usage)에서 세 글자를 입력하고 Tab을 눌러요. 8자 이상으로 고치면 오류가 사라져요.
3. [읽기 전용과 비활성](/components/view/password-field#navigation)에서 읽기 전용 값을 확인해요. Tab으로 이동하면 비활성 입력칸과 버튼은 건너뛰어요.

## 설치본에서 확인할 일

독립 프로젝트에서 입력칸과 아이콘 버튼의 스타일과 토큰을 함께 확인해요. 로그인과 가입 폼에서 자동 완성 유형이 구분되고 표시 전환으로 제출이 실행되지 않아야 해요. 밝은 화면과 어두운 화면, 좁은 화면과 확대 상태에서 초점과 오류를 확인해요. 입력한 비밀번호가 예제 코드에 나타나지 않는지도 확인해요.
