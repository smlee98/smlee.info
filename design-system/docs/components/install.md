# shadcn 레지스트리 설치 검증

프로젝트를 배포하거나 작업 트리를 덮어쓰지 않고, 설치형 컴포넌트를 별도 Next App Router 프로젝트에 추가한다.

- 평소처럼 저장소에서 레지스트리 산출물을 만든 뒤 `node design-system/tests/showcase/install-smoke.mjs`를 실행한다. 실제 `shadcn add`와 신규 소비자 타입 검사를 사용한다. 기존 저장소의 Yarn 패키지 캐시와 lockfile을 사용하며 네트워크와 install scripts는 끈다. Yarn/Corepack이 Node와 같은 경로가 아닌 환경에서는 `YARN_JS`에 Yarn/Corepack의 JavaScript 진입점을 준다.
- `node design-system/tests/showcase/install-smoke.mjs --dry-run`: 레지스트리 의존성 해석 및 제한된 파일/CSS 변경 계획 확인. 이 모드는 설치 성공을 주장하지 않는다.
- `public/r`은 읽기 전용이다. 일회용 HTTP 서버는 127.0.0.1에만 바인딩하고, 설치용 응답 안에 있는 자체 배포 주소만 로컬로 바꾼다. 각 테스트가 출력하는 OS 임시 경로만 기록·검수에 사용한다. 테스트가 공유 디렉터리를 정리하지 않는다.

대상: demo-button, demo-modal, demo-tabs. 파일 위치는 소비자 `components.json`에서 설정한 `src/components/examples` 및 `src/components/ui`. CLI 4.12에서 8개 파일 생성과 Tailwind CSS 주입을 확인했다. Dry-run이 class-variance-authority·radix-ui·lucide-react와 CSS 수정 대상을 표시했다. Tailwind 4.3 컴파일러는 @theme 안으로 추가된 모션 키프레임을 보존하고 일반 상태 셀렉터는 루트에 남긴다. 전체 설치형 예제 148종의 실제 add, 배포 URL, 다른 패키지 매니저/카테고리 변형, 소비자 프로덕션 빌드는 검증 범위에 포함하지 않는다.

최종 재확인: 새 임시 경로에서 실제 shadcn 설치 → lockfile 기반 오프라인 Yarn 설치 → 엄격한 소비자 TypeScript 검사를 통과했다. 그 검증 경로를 `node design-system/tests/showcase/install-smoke.mjs --reuse=<출력된 경로>`로 다시 사용하여 새 레지스트리 바이트로 실제 재설치하고, 소비자 환경의 Tailwind/PostCSS 컴파일과 TypeScript 검사를 다시 통과했다. CSS 결과에서 탭 표시기·모달 애니메이션 셀렉터와 실제 키프레임을 확인했다. `--reuse`는 OS 임시 폴더의 지정 패턴 경로와 동일 lockfile 지문이 있는 기존 검증 fixture에만 쓰며 Yarn 링크 시간을 줄인다. 오프라인 설치 시 원래 패키지 목록 상의 fumadocs/zod 피어 경고와 스크립트 비활성 안내만 있었다.
