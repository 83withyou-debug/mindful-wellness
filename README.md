# 마인드풀 웰니스 홈페이지

- `js/content.js`: 모든 문구, 메뉴, 이미지, 연락처, 문의 전송 주소. 평소에는 이 파일만 수정합니다.
- `css/tokens.css`: 색, 서체, 간격
- `js/views.js`: 공통 컴포넌트와 페이지 / `js/app.js`: 이동, 스크롤
- `node build.mjs`: `index.html`(미리보기)과 `dist/`(배포용 정적 페이지 14개, sitemap, robots) 생성

## 배포
`main` 브랜치에 올리면 Vercel이 `node build.mjs`를 실행해 `dist/`를 배포합니다. 운영 주소는 `js/content.js`의 `SITE.origin`에 적습니다.

- 문의 이메일: `js/content.js`의 `SITE.business`의 `이메일`
- 검색 노출: `js/content.js`의 `SITE.searchable`을 `true`로 변경
- 사진 교체: `img/`에 파일을 넣고 `IMAGES`의 `src`, `w`, `h`, `alt`, `pos` 수정
