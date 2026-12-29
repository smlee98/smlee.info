# Input · Checkbox · Switch · Select

[Input](https://heroui.com/en/docs/react/components/input), [Checkbox](https://heroui.com/en/docs/react/components/checkbox), [Switch](https://heroui.com/en/docs/react/components/switch), [Select](https://heroui.com/en/docs/react/components/select) v3.2.9의 공개 데모를 Edge에서 기본/다크로 열고, 상태를 전환했다. 캡처는 .omx/hero/ref-_.png, .omx/hero/local-inputs-_.png.

| 컴포넌트 | 관찰                                                                                                                            | 로컬 적용                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input    | 36px 높이, 12px 모서리, 가로 12px 패딩. 밝은 표면은 흰색 + 1px 미세 음영, 어두운 테마는 밝은 외곽 경계. 색/테두리/그림자 150ms. | 기본과 secondary 표면, 오류와 읽기 전용을 구분. 기존 네이티브 ref, 변경·폼 이벤트 유지.                                                                 |
| Checkbox | 16px / 반경 6px, 12px 표시기, 채움 200ms와 빠른 눌림.                                                                           | Radix checked/indeterminate 상태에서 SVG 경로가 드러남. 상태나 눌림 때문에 글자·요소 위치가 바뀌지 않음.                                                |
| Switch   | 기본 40×20 트랙, 22×16px 손잡이, 2px 가장자리. 트랙 250ms, 논리적 인라인 이동 300ms cubic-bezier(.32,.72,0,1).                  | 같은 이동 거리와 곡선, RTL에서 반대 방향, 화면 축소와 무관한 크기 props.                                                                                |
| Select   | 36px 트리거, 12px 모서리, 150ms 화살표 회전, 36px 메뉴 행.                                                                      | 단일 문자열 계약과 기존 item-aligned 유지. popper에 실제 방향·기준점에 따른 CSS 진입·퇴장 적용. 표면은 앱 토큰으로 포털까지 상속. 다중 선택은 별도 API. |

Edge 1280px 라이트 / 390px 터치 다크 모션 감소에서 한글 입력, 라벨 클릭, mixed→checked, switch 터치/키보드, 선택·비활성 옵션, Escape와 포커스 복귀, asChild 트리거, 실제 FormData, reset, 페이지 오류 없음 확인. popper 기본 진입/모션 감소 비교: enter vs none. Select의 기존 Radix reset은 hidden select의 폼 값 복원을 확인했으며 같은 시점의 보이는 트리거 상태까지는 이 검사에 포함하지 않았다.

## 확장 구현과 이어서 할 일

- **Free 폼**: 16종(대표 2개 포함)의 실동작 예제. InputOTP 한 필드로 숫자 붙여넣기·삭제·자동완성 규칙, NumberField 네이티브 숫자 입력과 증감·경계, 폼 기본 유효성/리셋 검증. 숫자 입력 자체의 지역별 소수 표시는 브라우저에 위임한다. OTP는 앱에서 임의 개수 슬롯을 조합하는 shadcn InputOTPGroup/Slot 구현으로 보지 않는다. CheckboxGroup의 required 제품 규칙은 애플리케이션 폼에 남는다.
- **날짜와 시간**: [shadcn/ui Date Picker](https://ui.shadcn.com/docs/components/radix/date-picker)의 입력·팝오버·달력 조합과 [HeroUI DatePicker](https://heroui.com/en/docs/react/components/date-picker), [TimeField](https://heroui.com/en/docs/react/components/time-field)의 키보드 편집 방식을 참고했다. DateField·DatePicker·Agenda는 달력과 YYYY-MM-DD 직접 입력을, DateRangePicker는 시작일·종료일과 범위 달력을 제공한다. TimeField는 24시간 HH:MM 직접 입력과 시·분 Select를 제공한다. 기본 date/time 선택창이나 OS별 표시 형식에 의존하지 않는다. 초 단위 값은 step이 허용할 때 직접 입력한다. 분절 입력이나 12시간제 선택 UI는 제공하지 않는다. 형식·윤일·범위·간격을 검증하고 잘못된 값은 폼 제출을 막는다.
- **Free 색상**: HSV 축, HSV↔HEX/RGB+A, 톤 팔레트, 값 필드 연결. 유효한 HEX 3/4/6/8자리를 적용하고 편집 도중에는 버퍼 유지. 포인터·방향키 영역 및 채도/밝기 숫자 입력 대안 제공. 타 색공간, 입력 순서 전수 검사는 후속.
- **Free 선택/컬렉션**: 단일 Select 계약과 별도 MultiSelect 배열 계약. Autocomplete는 트리거 내부 검색, Combobox는 본문에서 검색. NFC 한글 필터와 조합 중 Enter 확정 방어. ListBox는 활성 항목/선택을 나누며 키보드·다중 선택·비활성, TagGroup은 제거 후 포커스 복귀. 다국어 문자 탐색·자유 입력 기본값 확장 및 여러 IME에 대한 실제 단말 검증은 남음.
- **Pro 폼**: 11종 작동 예제. 네 셀 편집 컴포넌트는 좁은 셀 패턴 예제이며 대규모 DataGrid에서 포커스/이벤트 전파 회귀는 아직. DropZone은 형식/크기 거부와 로컬 callback, 전송은 하지 않는다. RichTextEditor는 본문에서 굵게·기울임·제목·인용·목록·실행 취소를 적용하는 WYSIWYG 편집면을 제공한다. 원본 공개 예제의 구분된 툴바, 문서 여백, 글자 수, 데이터 출력 구조를 비교했다. 브라우저 네이티브 편집 명령을 사용하며 초점과 undo를 유지한다. 붙여넣기는 텍스트만 허용하고 HTML은 줄·서식 허용 목록으로 변환한다. Markdown과 허용된 구조 결과를 제공한다. 원본 선택 버블, 링크 편집, 플러그인 확장의 대응은 남아 있다. NumberStepper는 길게 누르기 및 취소를 지원한다. Pro 원본 내부 동작은 단정하지 않으며 공개 레퍼런스와 별도 비교 필요.

실행 확인: 14개 Edge 브라우저 사례에서 NumberField 실제 폼 값, Slider와 RadioGroup 방향키, Calendar 이동, DateRange 선택, ColorField/SwatchPicker, 검색형 Combobox/Autocomplete와 IME, OTP, 안전한 서식, DropZone 거부/수락, Form submit/reset, TagGroup 후속 초점 확인. 시각 캡처는 .omx/hero/local-*.png. 테스트 6개는 src/features/system/tests/inputs.test.ts (NFC, HSV/알파, 윤일·날짜 비활성, 차트 결측/음수/0).

### 회귀 테스트 재실행

개발 서버를 켠 뒤 루트에서 `node design-system/tests/components/verify-inputs.mjs`. Edge 기본 경로를 쓰며 `BROWSER_PATH`로 변경할 수 있다. 기본 URL은 `http://127.0.0.1:3174/components`, `COMPONENTS_URL`로 변경 가능하다. 슬러그를 인자로 전달하면 해당 테스트만 실행한다.

46종 모두 갤러리의 대표 조작을 브라우저에서 확인했다. 첫 전체 실행에서 Label locator만 실패해 실제 label[for]에 맞춰 수정하고 같은 실행 환경에서 별도 통과를 확인했다. RadioButtonGroup 키보드 탐색도 별도 통과했다. 날짜·시간은 Asia/Seoul, America/Los_Angeles, Pacific/Auckland에서 기본값과 입력값을 확인했다. 조합 중 Enter 테스트는 브라우저 Composition 이벤트 시뮬레이션이며 OS IME 사용자 테스트가 아니다. 모든 원본 모션 세부 사양을 재현했다는 판정은 아니다.

## 갤러리 조작 회귀 검사

- `node design-system/tests/components/core.browser.mjs`: 상단 팔레트가 BookmarkButton과 복사한 코드에 반영되는지, 저장 상태를 바꿀 수 있는지, TextFlip 문구를 입력한 뒤 설정 메뉴로 포인터를 옮겨도 설정이 보이는지 확인한다. 공통 설정은 Input·Select·Checkbox·ToggleGroup을 사용하고 NativeSelect는 해당 컴포넌트 자체의 예제에만 둔다. 상단 팔레트가 없는 개별 문서에는 색상 편집을 유지한다.
- `node design-system/tests/components/verify-inputs.mjs input-otp checkbox`: OTP 바깥 링 제거, 마지막 칸과 방향키·클릭 위치, blur 시 강조 해제, 부모 체크박스와 자식 구분선의 중심 오차(0.5px 이내)를 확인한다.
- `node design-system/tests/components/verify-datetime.mjs`: 기본 화면과 360px 다크·동작 줄이기에서 윤일, 방향키·Escape, 시간 범위, 시·분 선택, 폼 제출과 초기화를 확인한다.
