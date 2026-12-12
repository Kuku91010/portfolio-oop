# 프로젝트 목록 관리의 객체지향 개선

**개선 대상:** 포트폴리오 프로젝트 목록의 데이터 관리와 탐색  
**결과 페이지:** [GitHub Pages](https://kuku91010.github.io/portfolio-oop/)  
**소스 저장소:** [Kuku91010/portfolio-oop](https://github.com/Kuku91010/portfolio-oop)

## 개선 배경과 전후 비교

기존 포트폴리오에서는 프로젝트 카드의 내용이 HTML에 직접 작성되어 있었고, 카테고리 필터는 한 스크립트에서 버튼과 카드 DOM을 찾아 표시 여부를 바꾸는 방식이었다. 프로젝트를 추가하려면 카드 마크업을 직접 복사해 수정해야 했으며, 탐색 기능을 추가할수록 데이터 처리와 화면 조작 코드가 같은 위치에 모이는 구조였다.

개선한 페이지에서는 프로젝트 정보를 JavaScript 객체로 관리하고, 객체 생성 시 규칙을 검증한 뒤 저장소에서 검색·분류·정렬하여 화면에 표시한다. 기존 카테고리 필터는 유지하면서 제목·설명·기술 태그 검색, 기간 정렬, 초기화 기능을 추가했다. 소개, 기술 스택, 타이핑 효과, 테마 전환, 이메일 복사 기능은 유지했다.

변경 전 코드는 [legacy/index.html](https://github.com/Kuku91010/portfolio-oop/blob/main/legacy/index.html)에 보관했다. 이는 기존 [Kuku91010/Kuku91010.github.io](https://github.com/Kuku91010/Kuku91010.github.io) 페이지의 사본이다. 변경 후에는 [index.html](https://github.com/Kuku91010/portfolio-oop/blob/main/index.html)이 프로젝트 카드의 틀을 제공하고, 실제 카드는 JavaScript 데이터로부터 생성된다. 따라서 콘텐츠 표현과 콘텐츠 자체가 분리되었다.

## 객체의 책임과 협력

~~~text
사용자 입력
    ↓
PortfolioController → FilterState (필터·검색어·정렬 상태)
    ↓ 조건 전달
ProjectRepository → Project (항목 정보·검색 조건 판단)
    ↓ 결과 목록
ProjectView (카드와 결과 상태 표시)
~~~

여기에는 세 가지 객체지향 관점을 적용했다. **캡슐화**는 Project와 FilterState의 private 상태 및 검증 동작에 적용해 잘못된 값이 내부 상태로 들어오지 않도록 했다. **책임 분리와 협력**은 항목 규칙, 목록 조회, 검색 상태, 화면 표시를 서로 다른 객체에 맡기고 PortfolioController가 순서대로 연결하는 방식으로 구현했다. 객체 간 연결에는 **합성**을 사용했다. 상속은 서로 다른 프로젝트 종류가 별도 동작을 갖지 않아 도입하지 않았다.

- **[Project](https://github.com/Kuku91010/portfolio-oop/blob/main/js/Project.js)**는 제목, 카테고리, 설명, 기간, 태그를 보유한다. 생성 시 필수값, 허용 카테고리, YYYY-MM 날짜 형식, 기간 순서와 태그를 검증하며, 카테고리와 검색어에 맞는지 판단한다.
- **[ProjectRepository](https://github.com/Kuku91010/portfolio-oop/blob/main/js/ProjectRepository.js)**는 Project 객체를 중복 없이 보관하고 조건에 맞는 목록을 반환한다. 조회 결과를 복사해 정렬하므로 저장된 원본 순서는 바뀌지 않는다.
- **[FilterState](https://github.com/Kuku91010/portfolio-oop/blob/main/js/FilterState.js)**는 현재 카테고리, 검색어, 정렬 방향을 관리한다. 유효하지 않은 카테고리와 정렬 값, 문자열이 아닌 검색어 변경 요청은 거부하고 기존 상태를 유지한다. 초기화 동작은 기본 조건으로 되돌린다.
- **[ProjectView](https://github.com/Kuku91010/portfolio-oop/blob/main/js/ProjectView.js)**는 결과 수, 카드, 검색 결과가 없는 경우의 안내를 DOM에 표시한다. 데이터 문자열은 HTML 이스케이프 후 삽입한다.
- **[PortfolioController](https://github.com/Kuku91010/portfolio-oop/blob/main/js/app.js)**는 브라우저 이벤트를 받고 FilterState 변경, 저장소 조회, 뷰 갱신을 연결한다. 데이터는 [js/app.js](https://github.com/Kuku91010/portfolio-oop/blob/main/js/app.js)의 INITIAL_PROJECTS에 정의되어 Project 생성과 저장소 등록에 사용된다.

객체들은 상속 대신 합성으로 연결했다. 프로젝트 종류마다 다른 동작이 필요한 상황이 아니므로 상속 구조는 추가하지 않았다. 이 선택은 현재 기능을 단순하게 유지하지만, 이후 항목마다 별도의 동작이 생기면 책임을 다시 나눌 필요가 있다.

## 설계 결정

첫째, 프로젝트 규칙을 Project 생성 시 검증한다. 잘못된 데이터가 저장소와 화면에 도달하기 전에 차단할 수 있고, 유효성 규칙이 모델 안에 모인다. 반면 필드나 허용 범위가 바뀌면 모델과 검증 사례도 함께 수정해야 한다.

둘째, 필터 상태와 표시 책임을 분리한다. 검색 조건의 초기화와 유효하지 않은 상태 요청을 독립적으로 관리할 수 있다. 대신 작은 정적 페이지에도 여러 파일과 객체가 필요하고, 컨트롤러가 각 객체의 호출 순서를 조정해야 한다. 현재 목록 규모와 기능에서는 이 비용보다 책임 구분의 이점이 크다고 판단했다.

콘텐츠는 브라우저에서 사용하는 정적 배열에 저장된다. 서버 저장, 관리자 입력 화면, 데이터베이스는 범위에 포함하지 않았다. 새 프로젝트는 INITIAL_PROJECTS에 데이터를 추가하는 방식으로 확장하며, Project의 기존 규칙에 맞지 않는 데이터는 생성 단계에서 거부된다.

## 동작 확인

자동 검증은 [tests/verify.mjs](https://github.com/Kuku91010/portfolio-oop/blob/main/tests/verify.mjs)에서 Project, ProjectRepository, FilterState의 규칙과 상태를 확인한다. Node.js 환경에서 사용한 명령은 다음과 같다.

~~~bash
npm test
~~~

실행 결과 모든 검증 사례가 통과했다.

| 확인 사례 | 요청 | 기대 및 확인 결과 |
|---|---|---|
| 정상 등록 | 유효한 프로젝트 두 개 생성 후 등록 | 두 항목이 저장소에서 조회됨 |
| 필수값 및 기간 검증 | 공백 제목, 시작월보다 이른 종료월 입력 | Project 생성이 거부됨 |
| 형식 검증 | 허용되지 않은 카테고리, 잘못된 월, 빈 태그 입력 | 각 잘못된 데이터가 거부됨 |
| 중복과 캡슐화 | 같은 제목 재등록, 조회 배열과 태그 복사본 변경 | 중복 등록은 거부되고 저장된 항목은 유지됨 |
| 검색·분류·정렬 | 카테고리 선택, 기술 태그 검색, 최신순·오래된순 전환 | 결과와 순서가 조건에 맞고 원본 목록 순서는 유지됨 |
| 상태 유지 | 잘못된 카테고리·정렬·검색어 자료형 요청 | 요청은 거부되고 기존 필터 상태가 유지됨 |
| 검색 조건 해제 | 일치 결과가 없는 키워드 검색 후 초기화 | 0건에서 전체 두 항목으로 복구됨 |

자동 검증은 도메인 규칙, 저장소, 필터 상태를 확인하며, DOM 렌더링과 실제 브라우저 이벤트를 자동화해 검사하지는 않는다. 배포 페이지를 브라우저에서 직접 확인했을 때 AI / Data 필터를 누르면 항목 수가 4개에서 1개로 바뀌고, 일치하지 않는 검색어를 입력하면 0건 안내가 표시됐다. 페이지를 다시 불러오면 전체 4개 항목으로 복구됐다. 페이지는 [GitHub Pages](https://kuku91010.github.io/portfolio-oop/)에 게시되어 있다. 페이지 모듈을 로컬에서 실행할 때는 ES Modules를 지원하는 정적 서버가 필요하며, 별도의 빌드 과정은 없다.

## 게시 및 출처

GitHub Pages는 저장소의 main 브랜치 루트에서 제공한다. index.html은 style.css와 js/app.js를 상대 경로로 불러오므로 이 파일 구조를 유지해 main에 반영하면 페이지가 갱신된다.

외부 코드나 템플릿은 사용하지 않았다. 변경 전 비교 자료는 기존 개인 포트폴리오와 그 사본인 legacy/index.html이다.


