# 모진수 연구 대시보드

https://usnij.github.io/research-presentations/research-dashboard/

**리포트 작성 → Research_repo main에 push → GitHub Actions → 메인 현황 자동 갱신**

## 앞으로 수정할 곳

보고서의 `## 대시보드 업데이트` 아래 여섯 항목만 작성합니다. 별도 대시보드 파일 편집은 필요 없습니다.

```markdown
## 대시보드 업데이트

- 연구 묶음: 샘플링 · densification
- 기준일: 2026-12-16
- 상태: 검토 중
- 현재 단계: 교정 방식 재검토
- 핵심 결과: 두 교정 후보가 선택 복원 기준에 미달했다. 교정 전체 학습은 보류했다.
- 다음 할 일: 벡터 평균 기반 교정의 선택 정확도와 계산 비용을 비교한다.
```

[작성 규칙·오류 해결·원본 코드](https://github.com/usnij/Research_repo/tree/main/tools/dashboard)

자동 반영: 해당 연구 카드의 현재 단계/최근 결과/다음 할 일, 연구별 현황, 최근 결과, 연구 여정. 다른 연구의 상태와 과거 기록은 유지됩니다. 기존 목표·옛 연구 흐름은 수동 편집 영역입니다.

- 전체 보고서 목록은 기존처럼 GitHub 원문에 연결됩니다.
- 현황 기준일이 가장 최근인 요약을 사용합니다. 나중에 올린 옛 보고서가 현재를 덮어쓰지 않습니다.
- 요약 항목이 없는 보고서는 목록에만 반영됩니다. 결과를 AI가 추정해서 채우지 않습니다.
- Actions가 `Research_repo`의 별도 `dashboard-data` 브랜치에 JSON만 게시합니다. main에 봇 커밋을 추가하지 않습니다.
- 페이지를 열거나 새로 확인하면 읽고, 화면이 보이는 동안 60초마다 현황을 확인합니다. Actions/CDN 처리 시간이 추가될 수 있습니다.
- 연결 실패 시 마지막 정상 상태를 유지하고 화면에 표시합니다. ‘자동 갱신 기록’에서 Actions의 형식 검사 오류를 확인할 수 있습니다.
- MCP·외부 AI 키는 필요 없습니다. MCP로 작성/업로드하더라도 같은 요약 형식이면 작동합니다.
- 아직 GitHub에 게시되지 않은 12월 10일 스트리밍 기록은 기존 보존본을 사용합니다. 더 오래된 보고서로 되돌리지 않으며 이후 요약이 올라오면 교체됩니다.

## 파일

- `app.js`: 화면, 수동 연구 목표/과거 흐름, 동기화
- `state-core.js`: 현황 검증 및 연구별 최신 요약 선택
- `state-snapshot.js`: 연결 실패에 대비한 배포 당시 현황
- `report-sync.js`: 보고서 목록 수집·분류
- `archive.js`, `published.js`: 기존 기록 메타데이터/목록
- `index.html`, `style.css`: 화면 틀·스타일
- `reports/6f4700c72b.html`: 12월 10일 스트리밍 기록 보존본

웹사이트 코드는 이 저장소의 main에 push하면 GitHub Pages로 배포됩니다.
자동화는 [공식 push 이벤트](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#push)와 [GITHUB_TOKEN](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token)을 사용합니다. 공개 웹페이지에는 토큰이 없습니다.
