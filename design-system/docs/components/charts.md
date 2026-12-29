# Pro 차트 구현 · 8개

[HeroUI Pro 차트 카탈로그](https://heroui.pro/docs/react/components)에서 공개 설명과 프리뷰를 확인했다. 모든 상세 페이지 HTTP 200. Edge로 캡처했지만 일부 iframe은 조회 당시 초기화 중이거나 배경 프레임만 보여 궤적/애니메이션 수치는 검증하지 못함. PieChart 공개 캡처에서 흰 패널, 왼쪽 상단 제목, 하단 색상 범례를 확인했다. 로컬은 동일한 위계에 중립 카드와 브랜드 상태 토큰을 적용했다. Pro 유료 소스나 차트 패키지를 추가하지 않았다.

## 배포 소스와 API

src/components/ui/chart.tsx는 데이터·시리즈 중심의 독립 SVG 구현이다. 기존 버튼·기본 프리미티브에서 import하지 않는다. 각 예제는 lazy 로드한다. ChartTooltip, AreaChart, BarChart, LineChart, ComposedChart, PieChart, RadarChart, RadialChart를 named export한다. label이 있는 데이터 배열, key/label/color/kind를 받는 시리즈, 제목/단위/locale이 공통이다. ChartTooltip은 별도 render component로 깔끔하게 교체 가능하다. 접근성은 역할과 이름, 탭 정지점, 좌우/처음/끝 키, 실시간 상태 영역과 전체 값 표로 제공한다.

| 항목          | 구현                                                              | 검증 또는 남은 비교                                                |
| ------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| AreaChart     | 복수 시리즈, 겹침 및 선택적 누적, 결측 지점 분리                  | 같은 데이터 축, 결측은 단위 테스트; Pro 전환 실측 미완료           |
| BarChart      | 복수 시리즈, 군집·선택적 누적, 양·음수 기준선                     | 음수 축·툴팁 브라우저 확인; Pro 전환 실측 미완료                   |
| ChartTooltip  | 항목 라벨·단위·동시 시리즈, 사용자 컴포넌트 교체                  | 키보드/포인터 툴팁 및 Escape 확인                                  |
| ComposedChart | bar/line/area를 한 축에 합성                                      | 툴팁 공통 값 확인; 다중 Y축은 미지원                               |
| LineChart     | 실제 데이터 점과 결측 구간 분리                                   | 키보드 포인트 검증; 데이터 길이 극한·복잡한 시계열 축 포맷 미검수  |
| PieChart      | 도넛·원형(innerRadius=0), 중앙 합계, 범례, 값이 모두 0일 때 빈 링 | 색상별 수치 키보드 확인; HeroUI 중첩 도넛은 미지원                 |
| RadarChart    | 레이더 축·시리즈 윤곽, 현재 축의 양 시리즈 값                     | 좁은 다크 페이지에서 라벨 확인; 긴 라벨·시리즈 수가 큰 경우 미검수 |
| RadialChart   | 시리즈별 원호, 0과 100, 중앙 값, 범례                             | 원호 수치 탐색 확인; 시작각 설정 미구현                            |

Edge 레퍼런스 접근 및 로컬 1280px 라이트/390px 모바일 다크·모션 감소 8종에서 Home/ArrowRight/Escape, 숨겨진 데이터 표, 실제 음수·백분율 확인. 원본과 동일 데이터를 쓴 모션 비교는 별도 단계로 남아 있다. 참고 스크린샷 .omx/hero/ref-_-chart.png, .omx/hero/local-_-chart-1280.png 및 390.png.

회귀 재실행: 개발 서버 시작 후 루트에서 `node design-system/tests/components/verify-charts.mjs`. `COMPONENTS_URL`과 `BROWSER_PATH` 설정을 지원한다. 키보드 및 라이트/다크 시나리오는 모두 통과했으며 영역 차트 포인터 진입/이탈은 Edge에서 별도 확인했다.

후속 개선: 범례는 토글 버튼으로, 현재 도표와 접근 가능한 데이터 표 양쪽에서 활성 항목을 일치시킨다. 선택이 없을 때의 빈 화면, 초기 로딩 및 오류를 각각 구분한다. 툴팁은 방향키, 포인터, 터치로 접근할 수 있으며 작은 화면에서 대체 데이터 표와 전환을 유지한다. 초기 SVG에는 CSS 투명도 전환을 사용하되 OS 모션 감소에서는 제거한다. 8종 모두 라이트와 모바일 다크에서 범례 비활성화·복원, 툴팁, Escape를 재검증했다.

추가 공개 데모 확인: BarChart(448×200px), ComposedChart(700×260px), LineChart(488×180px), PieChart(328×220px), RadarChart(388×280px), RadialChart(200×200px) 프레임에서 실제 SVG 렌더링을 확인했다. 막대 hover의 은은한 열 강조와 레이더 그리드의 방사형 축을 구현에 반영했다. AreaChart/ChartTooltip은 공개 문서는 열렸지만 이 검사 동안 프리뷰 SVG를 실측하지 못했다. 공개 참조 캡처는 .omx/hero/ref-chart-interactive-*.png.
