// 공통 컴포넌트와 페이지 화면. 데이터는 content.js에서만 가져옵니다.
import { SITE, CONTACT, IMAGES, PROGRAMS, VALUES, STEPS, AGES, WELLNESS, FOUNDER, PARTNER_POINTS, PARTNER_NOTICE, ORG, NAV } from './content.js';
import { SIGNATURE } from './signature.js';

export const ROUTES = ['home', 'about', 'program', ...PROGRAMS.map(p => 'program-' + p.id), 'wellness', 'partners', 'organizations', 'contact', 'privacy', '404'];

// 주소 'about-vision' → 페이지 about, 영역 about-vision
export function resolve(key) {
  if (!key) return { route: 'home' };
  if (ROUTES.includes(key)) return { route: key };
  const route = ROUTES.filter(r => key.startsWith(r + '-')).sort((a, b) => b.length - a.length)[0];
  const known = NAV.some(n => n[3].some(s => s[0] === key));
  return route && known ? { route, section: key } : { route: '404' };
}

// 미리보기(hash)와 배포용(static) 주소 방식
let mode = 'hash';
export const setMode = m => { mode = m; };
export function url(key) {
  if (mode === 'hash') return '#' + key;
  const { route, section } = resolve(key);
  return pathOf(route) + (section ? '#' + section : '');
}
export const pathOf = r => r === 'home' ? '/' : r.startsWith('program-') ? `/program/${r.slice(8)}/` : `/${r}/`;
const asset = f => (mode === 'hash' ? 'img/' : '/img/') + f;

/* ---------- 컴포넌트 ---------- */
const btn = (key, text, kind = '') => `<a class="btn ${kind}" href="${url(key)}">${text}</a>`;
const more = (key, text) => `<a class="more" href="${url(key)}">${text}</a>`;
const lines = a => a.map(t => `<span class="ln">${t}</span>`).join(' ');
const list = (a, cls = 'plain') => `<ul class="${cls}">${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
function pic(key, { cls = '', eager = false, mobile } = {}) {
  const i = IMAGES[key], m = mobile && IMAGES[mobile];
  return `<figure class="pic ${cls}"><div class="frame"><picture>${m ? `<source media="(max-width:760px)" srcset="${asset(m.src)}" width="${m.w}" height="${m.h}">` : ''}<img src="${asset(i.src)}" width="${i.w}" height="${i.h}" alt="${i.alt}"${i.pos ? ` style="object-position:${i.pos}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></picture></div>${i.pending ? `<figcaption>${i.pending}</figcaption>` : ''}</figure>`;
}
const pageHead = (h, lead, extra = '') => `<header class="wrap pagehead"><h1 tabindex="-1">${lines(h)}</h1><div class="lead"><p>${lead}</p>${extra}</div></header>`;

const programCard = p => `<li><a class="card" href="${url('program-' + p.id)}">${pic(p.img)}<h3>${p.ko}</h3><p class="en">${p.en}</p><p>${p.short}</p></a></li>`;
const programGrid = (skip) => `<ul class="cards ${skip ? 'four' : ''}">${PROGRAMS.filter(p => p.id !== skip).map(programCard).join('')}</ul>`;
const founderBlock = (h = 'h2') => `<div class="wrap founder">${pic('founder')}<div><${h} class="sign"><span>${FOUNDER.name} 대표</span><svg viewBox="${SIGNATURE.viewBox}" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="1.2" fill-rule="evenodd" d="${SIGNATURE.path}"/></svg></${h}><p class="role">${FOUNDER.role}<span class="en">${FOUNDER.roleEn}</span></p><p class="big">${FOUNDER.intro}</p>${FOUNDER.groups.map(([t, a], i) => `<details class="fold" ${i < 1 ? 'open' : ''}><summary>${t}</summary>${list(a)}</details>`).join('')}</div></div>`;
const contactBand = () => `<section class="closing" aria-labelledby="closing-h">${pic('close', { cls: 'bg' })}<div class="wrap"><h2 id="closing-h">${lines(['나를 돌보는 첫걸음,', '함께 시작해요.'])}</h2><div class="doors"><a href="${url('contact-program')}"><strong>프로그램 참여 문의</strong><span>개인 참여, 과정, 워크숍이 궁금하신 분</span></a><a href="${url('contact-partner')}"><strong>기관·기업 협력 문의</strong><span>출강, 교육, 공동 프로그램을 찾으시는 기관</span></a></div></div></section>`;

export function header(route) {
  const top = route.split('-')[0];
  return `<a class="skip" href="#main">본문으로 건너뛰기</a><div class="wrap bar"><a class="logo" href="${url('home')}" aria-label="마인드풀 웰니스 홈">MINDFUL WELLNESS</a>
  <nav class="desk" aria-label="주 메뉴"><ul>${NAV.map(([k, en, ko, sub]) => `<li><a href="${url(k)}" ${top === k ? 'aria-current="page"' : ''}>${en}</a><div class="drop"><ul>${sub.map(([s, t]) => `<li><a href="${url(s)}">${t}</a></li>`).join('')}</ul></div></li>`).join('')}</ul></nav>
  <button class="burger" type="button" aria-expanded="false" aria-controls="mobile-menu"><span class="sr">메뉴 열기</span><i></i><i></i></button></div>
  <nav class="mobile" id="mobile-menu" aria-label="모바일 메뉴" hidden><ul>${NAV.map(([k, en, ko, sub]) => `<li><details ${top === k ? 'open' : ''}><summary><span class="en">${en}</span><span>${ko}</span></summary><ul><li><a href="${url(k)}">${ko} 전체 보기</a></li>${sub.map(([s, t]) => `<li><a href="${url(s)}">${t}</a></li>`).join('')}</ul></details></li>`).join('')}</ul></nav>`;
}
export function footer() {
  return `<div class="wrap foot"><p class="footlogo">MINDFUL WELLNESS</p><p class="slogan">${SITE.slogan.join(' ')}</p>
  <nav aria-label="하단 메뉴">${NAV.map(([k, en, ko, sub]) => `<div><a href="${url(k)}">${ko}</a>${sub.map(([s, t]) => `<a href="${url(s)}">${t}</a>`).join('')}</div>`).join('')}</nav>
  <dl>${Object.entries(SITE.business).map(([k, v]) => `<div><dt>${k}</dt><dd>${v ?? '등록 예정'}</dd></div>`).join('')}</dl>
  <p class="legal"><a href="${url('privacy')}">개인정보 처리방침</a><span>© 마인드풀 웰니스</span></p></div>`;
}

/* ---------- 페이지 ---------- */
const values = () => `<ul class="values">${VALUES.map(([w, t]) => `<li><strong>${w}</strong><span>${t}</span></li>`).join('')}</ul>`;

const home = () => `
<section class="hero">${pic('hero', { cls: 'bg', eager: true, mobile: 'heroM' })}<div class="wrap"><div class="herotext"><p class="brand">MINDFUL WELLNESS</p><h1 tabindex="-1">${lines(SITE.slogan)}</h1><p>여성의 마음건강과 관계성장을 위한 문화심리·웰니스 프로그램을 통해 자신을 이해하고 타인과 소통하며 주체적인 삶을 만들어가도록 함께합니다.</p><div class="btns">${btn('about', '브랜드 알아보기')}${btn('program', '프로그램 살펴보기', 'line')}</div></div></div></section>

<section class="pad"><div class="wrap split"><h2 class="xl">${lines(['나를 이해하는 시간,', '삶이 달라지는 시작.'])}</h2><div class="prose"><p class="big">일과 가족, 돌봄과 경력의 변화. 여러 역할을 지나오는 동안 정작 나의 마음은 뒤로 미뤄지곤 합니다.</p><p>마인드풀 웰니스는 30~50대 여성이 자신의 감정과 욕구를 살피고, 타인과 건강하게 소통하며, 새로운 가능성을 찾아가도록 돕습니다. 자기이해와 관계소통 교육을 중심에 두고 마음건강, 문화예술, 자기돌봄, 여성성장 프로그램을 하나로 연결합니다.</p>${more('about-story', '브랜드 스토리 보기')}</div></div><div class="wrap">${pic('circle', { cls: 'wide' })}</div></section>

<section class="green pad"><div class="wrap"><h2>${lines(['우리가 소중히 여기는', '다섯 가지 가치'])}</h2>${values()}</div></section>

<section class="pad"><div class="wrap"><div class="row"><h2>${lines(['지금 나에게 필요한', '돌봄을 만나보세요'])}</h2>${more('program', '전체 프로그램 보기')}</div>${programGrid()}</div></section>

<section class="sand pad"><div class="wrap split approach"><div class="stick"><h2>${lines(['이해에서 성장까지,', '네 걸음으로 이어집니다'])}</h2><p>한 번의 체험으로 끝나지 않도록, 나를 아는 시간에서 삶의 변화까지 차근차근 이어 갑니다.</p></div><ol class="steps">${STEPS.map(([e, k, t]) => `<li><span class="en">${e}</span><h3>${k}</h3><p>${t}</p></li>`).join('')}</ol></div></section>

<section class="pad"><div class="wrap experience"><div class="xhead"><h2>${lines(['향기와 손끝으로', '나를 만나는 시간'])}</h2><p>아로마와 향기, 문화예술 활동으로 일상에서 이어갈 수 있는 자기돌봄을 경험합니다.</p>${more('wellness', '웰니스 경험 보기')}</div>${[1, 0, 2].map((n, i) => [WELLNESS[n], 'abc'[i]]).map(([w, c]) => `<a class="x-${c}" href="${url('wellness-' + w.id)}">${pic(w.img)}<span>${w.ko}</span></a>`).join('')}</div></section>

<section class="pad topline">${founderBlock()}</section>

<section class="sand pad"><div class="wrap split"><div><h2>${lines(['분야를 넘어 함께하는', '전문 파트너'])}</h2>${more('partners', '파트너 네트워크 보기')}</div><div class="prose"><p class="big">특정 직종이나 분야에 머무르지 않고, 다양한 전문성과 경험을 가진 사람들과 프로젝트별로 협력합니다.</p><p>${PARTNER_NOTICE}</p></div></div></section>

<section class="pad"><div class="wrap"><div class="row"><h2>${lines(['기관과 기업의 자리에도', '돌봄을 더합니다'])}</h2>${more('organizations', '협력 방식 보기')}</div><ul class="orgs">${ORG.map(o => `<li><a href="${url('organizations-' + o.id)}"><h3>${o.ko}</h3><p class="who">${o.who}</p><p>${o.text}</p></a></li>`).join('')}</ul></div></section>
${contactBand()}`;

const about = () => `
${pageHead(['여성의 삶을 돌보는', '문화심리·웰니스 브랜드'], '마인드풀 웰니스는 여성이 자신의 마음을 이해하고 타인과 건강하게 소통하며, 문화예술과 자기돌봄을 통해 주체적인 삶의 성장을 이어가도록 지원합니다.')}
<div class="bleed">${pic('mind', { eager: true })}</div>
<section class="pad" id="about-story"><div class="wrap split"><h2>${lines(['역할 너머의', '나를 위한 자리'])}</h2><div class="prose"><p class="big">여성은 생애 과정에서 일과 가족, 관계와 돌봄, 경력의 변화, 중년 이후의 전환을 경험합니다.</p><p>그 안에서 나의 감정과 욕구를 살피고, 건강하게 소통하고, 새로운 가능성을 찾을 수 있는 자리가 꾸준히 필요합니다. 마인드풀 웰니스는 그 필요에서 시작했습니다.</p>${list(['성향과 감정, 행동 패턴을 이해하는 자기이해 교육', '가족·부부·세대·대인관계를 위한 경청과 소통', '문화예술을 통한 자기표현과 사회적 연결', '일상에서 실천하는 자기돌봄 경험', '재능 발견과 역량 강화, 사회참여 지원'], 'ruled')}</div></div></section>
<section class="green pad" id="about-vision"><div class="wrap"><div class="vm"><div><h2>비전</h2><p>여성의 마음건강과 관계성장을 지원하는 문화심리·웰니스 플랫폼으로 성장합니다.</p></div><div><h2>미션</h2><p>여성이 자신을 이해하고 타인의 다름을 존중하며, 건강한 관계와 주체적인 삶을 만들어 가도록 지원합니다.</p></div></div>${values()}</div></section>
<section class="pad" id="about-founder">${founderBlock()}</section>
${contactBand()}`;

const program = () => `
${pageHead(['다섯 가지 돌봄,', '하나로 이어지는 성장'], '자기이해와 관계소통을 중심으로 마음건강, 문화예술, 자기돌봄, 여성성장 프로그램이 유기적으로 연결됩니다.')}
<section class="wrap padb">${programGrid()}</section>
<section class="sand pad"><div class="wrap"><h2>${lines(['삶의 시기마다', '필요한 돌봄은 다릅니다'])}</h2><div class="ages">${AGES.map(([a, t, h]) => `<div><h3>${a}</h3><p class="big">${t}</p><p>${h}</p></div>`).join('')}</div></div></section>
${contactBand()}`;

const detail = p => `
<header class="detail"><div><p class="crumb"><a href="${url('program')}">프로그램</a></p><h1 tabindex="-1">${p.ko}</h1><p class="en">${p.en}</p><p class="big">${p.intro}</p>${btn('contact-program', '이 프로그램 문의하기')}</div>${pic(p.img, { eager: true })}</header>
<section class="pad"><div class="wrap split"><h2>${p.line}</h2><dl class="ruledl">${p.items.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div></section>
<section class="sand pad"><div class="wrap split"><h2>참여 안내</h2><div><dl class="facts"><div><dt>대상</dt><dd>30~50대 여성, 기관·기업·단체</dd></div><div><dt>진행 방식</dt><dd>소그룹 교육, 워크숍, 정기 과정, 기관 프로그램</dd></div><div><dt>일정과 장소</dt><dd>등록 예정</dd></div><div><dt>참가비</dt><dd>등록 예정</dd></div></dl>${p.note ? `<p class="note">${p.note}</p>` : ''}</div></div></section>
<section class="pad"><div class="wrap"><h2>함께 이어지는 프로그램</h2>${programGrid(p.id)}</div></section>`;

const wellness = () => `
${pageHead(['감각을 깨우고', '마음을 쉬게 하는 경험'], '향기를 고르고, 손으로 만들고, 색을 올리는 시간. 일상에서 나를 돌보는 감각적이고 실천적인 경험입니다.')}
${WELLNESS.map((w, i) => `<section class="feature ${i % 2 ? 'flip' : ''}" id="wellness-${w.id}">${pic(w.img, { eager: !i })}<div><h2>${w.ko}</h2><p class="big">${w.text}</p>${list(w.list, 'ruled')}${more('program-' + w.program, PROGRAMS.find(p => p.id === w.program).ko + ' 프로그램 보기')}</div></section>`).join('')}
${contactBand()}`;

const partners = () => `
${pageHead(['다름이 모여', '더 깊은 돌봄이 됩니다'], '마인드풀 웰니스는 다양한 분야의 전문성과 경험을 가진 사람들과 협력하는 열린 파트너 네트워크를 지향합니다.', btn('contact-partner', '파트너 협력 문의하기'))}
<div class="bleed">${pic('circle', { eager: true })}</div>
<section class="pad" id="partners-experts"><div class="wrap split"><h2>${lines(['함께 일하는', '방식'])}</h2><dl class="ruledl">${PARTNER_POINTS.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div></section>
<section class="green pad" id="partners-network"><div class="wrap split"><h2>${lines(['프로젝트마다 새로 꾸리는', '협력 네트워크'])}</h2><div class="prose"><p class="big">개인 프로그램부터 기관·기업·지역사회 사업까지, 목적에 맞는 전문가가 모여 함께 기획하고 운영합니다.</p><p>${PARTNER_NOTICE}</p><p>파트너 소개는 협력이 확정되는 대로 순차적으로 등록합니다.</p></div></div></section>
${contactBand()}`;

const organizations = () => `
${pageHead(['구성원의 마음과 관계를', '돌보는 교육 파트너'], '복지기관, 평생학습기관, 문화기관, 여성단체, 기업과 공공기관의 목적에 맞춰 소통, 마음건강, 문화·웰니스 프로그램을 제안합니다.', btn('contact-partner', '기관·기업 협력 문의하기'))}
<div class="bleed">${pic('arts', { eager: true })}</div>
<section class="pad"><div class="wrap">${ORG.map(o => `<article class="orgrow" id="organizations-${o.id}"><h2>${o.ko}</h2><div><p class="who">${o.who}</p><p class="big">${o.text}</p><p>${o.deal}</p></div>${list(o.list, 'ruled')}</article>`).join('')}</div></section>
<section class="sand pad"><div class="wrap"><h2>협력은 이렇게 진행됩니다</h2><ol class="flow"><li><h3>문의</h3><p>목적, 대상, 희망 시기를 알려 주세요.</p></li><li><h3>협의</h3><p>필요한 주제와 운영 방식을 함께 정합니다.</p></li><li><h3>설계</h3><p>프로그램과 담당 전문가를 구성합니다.</p></li><li><h3>운영</h3><p>역할과 책임 범위를 확정하고 진행합니다.</p></li></ol></div></section>
${contactBand()}`;

const field = (id, label, input, hint = '') => `<div class="field"><label for="${id}">${label}</label>${input}${hint ? `<p class="hint">${hint}</p>` : ''}<p class="err" id="${id}-err" hidden></p></div>`;
const inp = (id, name, type, req, ac) => `<input id="${id}" name="${name}" type="${type}" ${req ? 'required' : ''} autocomplete="${ac}" aria-describedby="${id}-err">`;
const sel = (id, name, opts) => `<select id="${id}" name="${name}"><option value="">선택해 주세요</option>${opts.map(o => `<option>${o}</option>`).join('')}</select>`;
const formEnd = pre => `${field(pre + '-msg', '문의 내용', `<textarea id="${pre}-msg" name="문의 내용" rows="6" required minlength="10" aria-describedby="${pre}-msg-err"></textarea>`)}
<div class="field check"><input type="checkbox" id="${pre}-agree" required aria-describedby="${pre}-agree-err"><label for="${pre}-agree">문의 답변을 위한 개인정보 수집·이용에 동의합니다</label><a href="${url('privacy')}">처리방침 보기</a><p class="err" id="${pre}-agree-err" hidden></p></div>
<button class="btn" type="submit">${CONTACT.endpoint ? '문의 보내기' : '문의 내용 정리하기'}</button><div class="result" role="status" tabindex="-1"></div>`;

const contact = () => `
${pageHead(['어떤 이야기든', '편하게 들려주세요'], '프로그램 참여와 기관·기업 협력, 두 가지 창구로 나누어 문의를 받습니다.')}
<section class="wrap contact"><div class="tabs" role="tablist" aria-label="문의 종류"><button type="button" role="tab" id="contact-program" aria-controls="panel-program" aria-selected="true">프로그램 참여 문의</button><button type="button" role="tab" id="contact-partner" aria-controls="panel-partner" aria-selected="false" tabindex="-1">기관·기업 협력 문의</button></div>
${CONTACT.endpoint ? '' : '<p class="notice">온라인 접수는 아직 연결 전입니다. 작성하신 내용은 전송되지 않으며, 정리된 문구를 복사해 두실 수 있습니다.</p>'}
<form id="panel-program" role="tabpanel" aria-labelledby="contact-program" data-kind="프로그램 참여 문의" novalidate>
${field('p-name', '이름', inp('p-name', '이름', 'text', 1, 'name'))}${field('p-tel', '연락처', inp('p-tel', '연락처', 'tel', 1, 'tel'))}${field('p-mail', '이메일 (선택)', inp('p-mail', '이메일', 'email', 0, 'email'))}${field('p-age', '연령대 (선택)', sel('p-age', '연령대', ['30대', '40대', '50대', '그 외']))}
<fieldset class="field full"><legend>관심 프로그램 (여러 개 선택 가능)</legend><div class="chips">${PROGRAMS.map(p => `<label><input type="checkbox" id="p-i-${p.id}" name="관심 프로그램" value="${p.ko}"><span>${p.ko}</span></label>`).join('')}</div></fieldset>${formEnd('p')}</form>
<form id="panel-partner" role="tabpanel" aria-labelledby="contact-partner" data-kind="기관·기업 협력 문의" novalidate hidden>
${field('o-org', '기관·기업명', inp('o-org', '기관·기업명', 'text', 1, 'organization'))}${field('o-name', '담당자 이름', inp('o-name', '담당자', 'text', 1, 'name'))}${field('o-tel', '연락처', inp('o-tel', '연락처', 'tel', 1, 'tel'))}${field('o-mail', '이메일', inp('o-mail', '이메일', 'email', 1, 'email'))}${field('o-type', '기관 유형 (선택)', sel('o-type', '기관 유형', ['복지기관', '평생학습기관', '문화기관', '여성단체', '기업', '공공기관', '전문 파트너', '기타']))}${field('o-kind', '협력 형태 (선택)', sel('o-kind', '협력 형태', [...ORG.map(o => o.ko), '전문 파트너 협업', '아직 정하지 않음']))}${formEnd('o')}</form></section>`;

const privacy = () => `
${pageHead(['개인정보 처리방침'], '운영 정보가 확정되면 이 페이지에 정식 처리방침을 게시합니다. 아래는 게시 전에 채워야 할 항목입니다.')}
<section class="wrap padb"><dl class="facts wide">${[['수집 항목', '문의 양식 기준: 이름, 연락처, 이메일, 기관명, 연령대, 문의 내용'], ['이용 목적', '문의 확인과 답변'], ['보유 및 이용 기간', '확정 후 등록 예정'], ['제3자 제공 및 처리 위탁', '확정 후 등록 예정'], ['이용자의 권리와 행사 방법', '확정 후 등록 예정'], ['개인정보 보호책임자', '확정 후 등록 예정'], ['시행일', '확정 후 등록 예정']].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></section>`;

const notFound = () => `<section class="wrap lost"><h1 tabindex="-1">${lines(['찾으시는 페이지가', '이곳에 없어요'])}</h1><p>주소가 바뀌었거나 잘못 입력되었을 수 있습니다.</p><div class="btns">${btn('home', '홈으로 가기')}${btn('program', '프로그램 살펴보기', 'line')}</div></section>`;

const PAGES = { home, about, program, wellness, partners, organizations, contact, privacy, 404: notFound };
PROGRAMS.forEach(p => { PAGES['program-' + p.id] = () => detail(p); });
export const render = route => (PAGES[route] || notFound)();
