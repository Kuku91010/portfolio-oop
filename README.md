# 개인 포트폴리오 페이지 객체지향 리팩토링

기존 포트폴리오의 프로젝트 카드와 필터 동작을 객체지향 구조로 나눈 정적 웹 페이지입니다. 화면은 GitHub Pages 또는 로컬 정적 서버에서 실행할 수 있습니다.

## 실행

1. 저장소 루트에서 `npm test`를 실행해 도메인 규칙 검증을 확인합니다.
2. `index.html`을 VS Code Live Server 또는 GitHub Pages로 엽니다. ES Modules를 사용하므로 `file://` 대신 로컬 서버를 권장합니다.

## 구성

- `js/Project.js`: 프로젝트 도메인 모델과 제목, 설명, 카테고리, 기간, 태그 검증
- `js/ProjectRepository.js`: 중복 확인, 프로젝트 보관, 검색/분류/정렬 결과 제공
- `js/FilterState.js`: 카테고리, 키워드, 정렬 상태와 초기화 관리
- `js/ProjectView.js`: 프로젝트 카드와 빈 결과 UI 렌더링
- `js/app.js`: 이벤트와 객체 협력 조율, 타이핑 효과, 테마 전환, 이메일 복사
- `tests/verify.mjs`: 규칙 위반과 필터 상태 복구 자동 검증

## 객체 간 협력

`PortfolioController`가 입력 이벤트를 받아 `FilterState`를 갱신하고, `ProjectRepository`에서 결과를 조회해 `ProjectView`에 렌더링을 요청합니다. `Project`는 생성 시 데이터 규칙을 확인합니다. 저장소는 조회 결과의 방어적 복사본을 반환해 정렬 중 원본 배열의 순서가 바뀌지 않도록 합니다.

프로젝트 데이터는 `js/app.js`의 `INITIAL_PROJECTS`에서 관리합니다. 새 프로젝트를 추가하면 화면 카드와 필터에 자동 반영됩니다. 예시 프로젝트와 소개 문구는 공개 전 사실 여부를 확인하세요.

## GitHub Pages

GitHub 저장소의 **Settings → Pages**에서 `main` 브랜치와 루트 폴더를 선택하면 Pages 배포를 설정할 수 있습니다. 배포 주소는 저장소의 Pages 설정에서 확인하세요.

## Original page

`legacy/index.html` preserves the original page unchanged from the existing public portfolio repository. It is included for the before-and-after comparison.

