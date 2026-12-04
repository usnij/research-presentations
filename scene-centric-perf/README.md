# Scene-centric PERF 발표자료 편집

## 문장 수정

**`index.html`이 편집 원본입니다.** VS Code에서 이 파일을 열고 문장을 검색해서 수정한 뒤 저장하세요. 별도 빌드 과정은 없습니다.

- `<!-- SLIDE 01 · … -->`처럼 각 슬라이드 시작 위치를 표시했습니다.
- 제목은 `<h1>…</h1>`, 설명은 `<p>…</p>` 등에서 태그 사이의 글자를 수정합니다.
- 문장 하나를 통째로 없애려면 그 문장을 감싼 `<p>…</p>`도 함께 지우면 됩니다.
- `id="s1"`, `data-qual`, `data-case`, `data-method` 같은 동작용 속성과 HTML 태그는 유지하세요.
- 이미지·카메라 데이터는 다른 파일에 있어서 문장을 수정할 때 이미지 문자열을 검색하거나 편집할 필요가 없습니다.

## 파일 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 슬라이드 제목·문장·표·차트·버튼 배치. 일반 문구는 여기서 수정 |
| `styles.css` | 글자 크기·색·여백·레이아웃 |
| `presentation.js` | 슬라이드 이동, 이미지 확대, COLMAP 조작 |
| `data.js` | 이미지 경로, 뷰별 PSNR, 카메라 좌표 등 비교 데이터 |
| `assets/` | 기존 이미지 140개. 원본 바이트 그대로 분리했으며 재압축하지 않음 |
| `export_standalone.py` | 현재 편집 내용을 이미지 포함 단일 HTML로 내보내기 |

`index.html`은 더블클릭으로 로컬 브라우저에서 열어 확인할 수 있습니다. 폴더 구조를 그대로 유지하세요. GitHub Pages에서도 같은 파일들이 사용됩니다.

## 웹페이지 반영

일반 문구만 고쳤다면:

```bash
cd /home/jinsu/Documents/GitHub/research-presentations
git add scene-centric-perf/index.html
git commit -m "Update presentation text"
git push
```

CSS나 JavaScript도 고쳤다면 변경한 파일도 `git add`에 지정합니다. Pages 배포 후 기존 링크에 반영됩니다.

https://usnij.github.io/research-presentations/scene-centric-perf/

## 단일 HTML이 필요한 경우

아래 명령은 **지금 편집한 `index.html`**과 이미지들을 합칩니다. 원본 문구로 되돌리지 않습니다.

```bash
python3 /home/jinsu/Documents/GitHub/research-presentations/scene-centric-perf/export_standalone.py \
  --output /tmp/scene-centric-perf-standalone.html
```

큰 단일 HTML은 전달용입니다. 계속 편집할 파일은 이 폴더의 작은 `index.html`입니다. 예전 연구 폴더의 `build_deck.py` 출력으로 이 파일을 덮어쓰면 직접 수정한 문구가 사라질 수 있으므로, 이후 일반 문구 수정은 여기에서 합니다.
