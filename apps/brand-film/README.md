# 이승민 브랜드 필름

홈에서 재생하는 버전은 **V5**예요. [V5 제작·검수 기록](review/v5/README.md)에서 Blender 원화 제작, 영상 렌더링, 홈 재생 검사 방법을 확인할 수 있어요.

## 제작 도구

이 폴더에서 `npm ci`로 영상 제작 도구를 설치하세요. V5의 장면은 `src/v5/`, 제작과 재생 검수 스크립트는 `scripts/v5/`에 있어요. Blender 원화를 준비하는 과정은 [제작 기록](review/v5/README.md#재현하기)에 있어요.

- `npm run film:proof`로 대표 프레임을 확인하고 `npm run film:preview`로 초안을 렌더링해요.
- `npm run film:master`와 `npm run film:encode:web`을 순서대로 실행하면 `renders/v5/`에 배포용 영상이 생겨요.
- `npm run film:qa`는 인코딩과 프레임을, `npm run film:playback`은 브라우저 재생을 확인해요.
- 포트폴리오 개발 서버를 켜고 `npm run film:browser`로 홈의 재생 동작을 검사해요. 주소는 `FILM_BASE_URL`로 지정할 수 있어요.
