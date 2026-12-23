// node build.mjs → index.html(미리보기용)과 dist/(배포용 정적 페이지)를 만듭니다.
import { cp, mkdir, writeFile, rm, readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SITE, META, IMAGES } from './js/content.js';
import { ROUTES, render, header, footer, setMode, setVersions, pathOf } from './js/views.js';

// Vercel에서 빌드하면 실제 운영 주소를 자동으로 사용합니다.
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) SITE.origin = 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL;

const FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500&family=Playfair+Display:wght@400;500&display=swap';
function page(route, mode) {
  setMode(mode);
  const s = mode === 'static', b = s ? '/' : '', [t, d] = META[route], link = SITE.origin + pathOf(route);
  return `<!DOCTYPE html>
<html lang="ko" data-mode="${mode}" data-route="${route}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t}</title>
${s ? '' : `<meta name="claude:search" content="여성의 마음건강과 관계성장을 위한 문화심리·웰니스 브랜드 마인드풀 웰니스의 홈페이지. 브랜드 소개, 다섯 가지 프로그램, 웰니스 체험, 파트너, 기관·기업 협력, 문의 페이지를 둘러볼 수 있다. 크림색과 테라코타 앰버, 세리프 제목, 햇살이 드는 정물 이미지로 꾸민 브랜드 웹사이트.">\n`}<meta name="description" content="${d}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${SITE.nameKo}"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}">
${s ? `<meta property="og:image" content="${SITE.origin}/img/${IMAGES.hero.src}"><meta property="og:url" content="${link}"><link rel="canonical" href="${link}">${!SITE.searchable || /404|privacy/.test(route) ? '<meta name="robots" content="noindex">' : ''}\n` : ''}<meta name="theme-color" content="#FDF9EF">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='16' fill='%23A45E3E'/%3E%3Cpath d='M16 25C8 19 9 11 16 6c7 5 8 13 0 19z' fill='%23FDF9EF'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${b}css/tokens.css"><link rel="stylesheet" href="${b}css/site.css">
${route === 'home' && s ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: SITE.nameKo, alternateName: SITE.name, url: SITE.origin, slogan: SITE.slogan.join(' ') })}</script>\n` : ''}</head>
<body>
<header id="head">${header(route)}</header>
<main id="main" tabindex="-1">${render(route)}</main>
<footer id="foot">${footer()}</footer>
<script type="module" src="${b}js/app.js"></script>
</body></html>`;
}
const versions = {};
for (const f of await readdir('img')) versions[f] = createHash('sha256').update(await readFile('img/' + f)).digest('hex').slice(0, 8);
setVersions(versions);
await writeFile('index.html', page('home', 'hash'));
await rm('dist', { recursive: true, force: true });
for (const r of ROUTES) {
  const dir = 'dist' + (r === '404' ? '/' : pathOf(r)); await mkdir(dir, { recursive: true });
  await writeFile(dir + (r === '404' ? '404.html' : 'index.html'), page(r, 'static'));
}
for (const d of ['css', 'js', 'img']) await cp(d, 'dist/' + d, { recursive: true });
const pub = ROUTES.filter(r => !/404|privacy/.test(r));
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pub.map(r => `<url><loc>${SITE.origin + pathOf(r)}</loc></url>`).join('')}</urlset>`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.origin}/sitemap.xml\n`);
console.log('완료:', ROUTES.length, '페이지');
