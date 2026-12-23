// 페이지 이동, 메뉴, 스크롤 인터랙션, 문의 폼
import { META, CONTACT } from './content.js';
import { render, header, footer, resolve, setMode } from './views.js';

const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const isStatic = root.dataset.mode === 'static';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const main = $('#main'), head = $('#head'), foot = $('#foot');
setMode(isStatic ? 'static' : 'hash');
let current = root.dataset.route || 'home', draft = {};

/* ---------- 메뉴 ---------- */
function menu(open) {
  const b = $('.burger'), m = $('#mobile-menu'); if (!b) return;
  b.setAttribute('aria-expanded', open); $('.sr', b).textContent = open ? '메뉴 닫기' : '메뉴 열기';
  m.hidden = !open; root.classList.toggle('locked', open); main.inert = foot.inert = open;
}
head.addEventListener('click', e => {
  if (e.target.closest('.burger')) menu($('#mobile-menu').hidden);
  else if (e.target.closest('a')) { menu(false); if (!e.target.closest('.skip')) { head.classList.add('shut'); } }
});
head.addEventListener('pointerleave', () => head.classList.remove('shut'));
head.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) head.classList.remove('shut'); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#mobile-menu').hidden) { menu(false); $('.burger').focus(); } head.classList.add('shut'); } });
matchMedia('(min-width: 1100px)').addEventListener('change', () => menu(false));

/* ---------- 스크롤 인터랙션 ---------- */
let seen;
function motion() {
  seen?.disconnect();
  if (calm.matches) return;
  seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('main h2, main .pic:not(.bg), .cards li, .values li, .steps li, .ages > div, .orgs li').forEach(e => {
    if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rise'); seen.observe(e); }
  });
}
let tick = 0;
function onScroll() {
  tick = 0;
  head.classList.toggle('scrolled', scrollY > 24);
  const st = $('.steps');
  if (st) { const r = st.getBoundingClientRect(); st.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height))); }
  if (!calm.matches) { const h = $('.hero .pic img'); if (h && scrollY < innerHeight) h.style.transform = `translateY(${scrollY * .08}px)`; }
}
addEventListener('scroll', () => { tick ||= requestAnimationFrame(onScroll); }, { passive: true });
addEventListener('resize', onScroll);

/* ---------- 문의 폼 ---------- */
function pick(id, focus) {
  $$('[role=tab]').forEach(t => { const on = t.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; if (on && focus) t.focus(); });
}
function problem(el) {
  const v = el.value.trim();
  if (el.type === 'checkbox') return el.required && !el.checked ? '개인정보 수집·이용에 동의해 주세요.' : '';
  if (el.required && !v) return '필수 항목입니다. 내용을 입력해 주세요.';
  if (v && el.type === 'tel' && !/^[+\d][\d\s-]{7,16}$/.test(v)) return '숫자와 하이픈으로 입력해 주세요. 예: 010-0000-0000';
  if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return '이메일 주소 형식을 확인해 주세요. 예: name@example.com';
  if (v && el.minLength > 0 && v.length < el.minLength) return `${el.minLength}자 이상 적어 주세요.`;
  return '';
}
function check(el) {
  const box = document.getElementById(el.id + '-err'); if (!box) return true;
  const m = problem(el); box.textContent = m; box.hidden = !m; el.setAttribute('aria-invalid', !!m); return !m;
}
function bindForms() {
  $$('[role=tab]').forEach(t => {
    t.onclick = () => pick(t.id);
    t.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); pick($$('[role=tab]').find(x => x !== t).id, true); } };
  });
  for (const f of $$('form')) {
    for (const el of f.elements) if (el.id in draft) el.type === 'checkbox' ? el.checked = draft[el.id] : el.value = draft[el.id];
    f.addEventListener('input', e => { draft[e.target.id] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
    f.addEventListener('focusout', e => { if (e.target.value && e.target.matches('input:not([type=checkbox]),textarea')) check(e.target); });
    f.addEventListener('submit', e => { e.preventDefault(); submit(f); });
  }
}
async function submit(f) {
  const bad = [...f.elements].filter(el => el.matches('input,textarea') && !check(el));
  const out = $('.result', f); out.replaceChildren();
  if (bad.length) return bad[0].focus();
  const data = { 문의종류: f.dataset.kind };
  for (const [k, v] of new FormData(f)) if (v.trim()) data[k] = data[k] ? data[k] + ', ' + v : v;
  const say = (title, text) => { const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = title; p.textContent = text; out.append(h, p); };
  if (!CONTACT.endpoint) {
    say('문의 내용을 정리했습니다. 아직 전송되지는 않았습니다.', '아래 문구를 복사해 두셨다가 접수 창구가 열리면 보내 주세요.');
    const pre = document.createElement('pre'), b = document.createElement('button');
    pre.textContent = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
    b.type = 'button'; b.className = 'btn line'; b.textContent = '문의 내용 복사';
    b.onclick = async () => { try { await navigator.clipboard.writeText(pre.textContent); b.textContent = '복사했습니다'; } catch { getSelection().selectAllChildren(pre); b.textContent = '복사가 막혀 있어 문구를 선택해 두었습니다'; } };
    out.append(pre, b);
  } else {
    const b = $('[type=submit]', f); b.disabled = true;
    try {
      const r = await fetch(CONTACT.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(r.status);
      say('문의가 접수되었습니다.', '확인 후 남겨 주신 연락처로 답변드리겠습니다.');
      for (const el of f.elements) delete draft[el.id]; f.reset();
    } catch { say('문의를 보내지 못했습니다.', '작성하신 내용은 그대로 남아 있습니다. 잠시 후 다시 보내 주세요.'); }
    b.disabled = false;
  }
  out.focus();
}

/* ---------- 페이지 이동 ---------- */
function meta(route) {
  const [t, d] = META[route]; document.title = t;
  for (const [s, v] of [['meta[name=description]', d], ['meta[property="og:title"]', t], ['meta[property="og:description"]', d]]) $(s)?.setAttribute('content', v);
}
function land(section, top = 0) {
  const tab = section && /^contact-/.test(section);
  if (tab) pick(section);
  const el = section && document.getElementById(section);
  if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' }); else scrollTo({ top, behavior: 'instant' });
  onScroll();
}
function bind() { bindForms(); motion(); onScroll(); }
const spots = {}; let viaLink = false, lastKey = location.hash.slice(1);
function go() {
  const key = location.hash.slice(1);
  if (key === 'main') { main.focus(); return; }
  const { route, section } = resolve(key), top = viaLink ? 0 : spots[key] || 0; viaLink = false; lastKey = key;
  if (route === current) {
    if (section) { if (/^contact-/.test(section)) pick(section); document.getElementById(section)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } else scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
    return;
  }
  const swap = () => { current = route; root.dataset.route = route; main.innerHTML = render(route); head.innerHTML = header(route); meta(route); menu(false); land(section, top); bind(); };
  const done = () => $('h1', main)?.focus({ preventScroll: true });
  if (document.startViewTransition && !calm.matches) document.startViewTransition(swap).updateCallbackDone.then(done); else { swap(); done(); }
}
if (!isStatic) {
  history.scrollRestoration = 'manual';
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; spots[lastKey] = scrollY; viaLink = true; if (a.hash === location.hash) go(); });
  addEventListener('hashchange', go);
  if (resolve(lastKey).route !== current) go(); else { bind(); if (lastKey) land(resolve(lastKey).section); }
} else { bind(); if (location.hash) land(location.hash.slice(1)); addEventListener('hashchange', () => land(location.hash.slice(1))); }

// 새 버전으로 바뀔 때 작성 중인 문의 내용을 유지
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ draft }));
hot?.ready?.(d => { if (d?.draft) { draft = d.draft; for (const [id, v] of Object.entries(draft)) { const el = document.getElementById(id); if (el) el.type === 'checkbox' ? el.checked = v : el.value = v; } } });
