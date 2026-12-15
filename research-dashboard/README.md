# 모진수 연구 대시보드

공개 주소: https://usnij.github.io/research-presentations/research-dashboard/

## 보고서를 올리는 방법

`usnij/Research_repo`의 **main 브랜치**에 Markdown 보고서를 commit/push하면 됩니다.
대시보드를 열 때 GitHub 공개 API에서 파일 목록을 읽고 최근 보고서·전체 기록을 갱신합니다.
이미 열린 페이지에서는 위쪽 **보고서 새로 확인** 버튼을 누릅니다. 대시보드 저장소를 다시 push할 필요는 없습니다.
원문 링크는 GitHub를 가리키므로 보고서 수정도 그대로 반영됩니다.

- 자동 수집: `report/*.md`, `Study/*.md`, `report/cvpr2027/**/*.md`, `report/nerf-keras/**/*.md`, `report/2026/**/*.md` 같은 연도 폴더.
- 제외: README, 리포트 작성 양식, 코드·assets·notes 안의 보조 문서.
- 파일명 예: `[DIGLAB][261216][모진수]SOLV3R_실험보고.md`. 날짜 `YYMMDD`로 최신순 정렬합니다.
- 새 기록은 제목의 키워드로 분류합니다. 자동 분류가 불확실하면 ‘기타 연구’로 표시합니다.
- 첫 화면 ‘최근에 정리한 것’은 날짜가 있는 보고서 3개를 표시합니다.
- 공개 API가 지연되거나 호출 한도에 걸리면 브라우저 캐시 또는 배포 당시 목록을 표시하고 화면에 알립니다. 새로 확인으로 재시도할 수 있습니다.
- 현재 연구 단계·해석·연구 여정은 자동 생성하지 않습니다. `app.js`의 `workCard`, `stages` 및 각 연구 함수에서 직접 편집합니다. 수동 요약 기준 날짜도 함께 수정하세요.

## 파일

- `index.html`: 전체 틀, 요약 편집일
- `style.css`: 화면 구성
- `app.js`: 연구 요약, 화면 및 자동 목록 연결
- `report-sync.js`: 수집 범위, 새 기록 제목·날짜·분류 규칙
- `archive.js`: 기존 기록의 수동 분류/제목과 출처 연결
- `published.js`: 배포 당시 공개 보고서 목록(오프라인 대비)
- `reports/6f4700c72b.html`: GitHub 미게시 12월 10일 기록의 기존 보존본. 해당 원문이 게시되면 자동으로 GitHub 원문 연결이 우선됩니다.

GitHub Pages는 이 저장소의 `main` → `/ (root)`를 사용합니다.
사이트 코드 수정은 commit/push 후 Pages 배포 완료 시 반영됩니다.
API 토큰·계정 비밀번호는 사용하지 않습니다.
