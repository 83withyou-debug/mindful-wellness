// 페이지 이동, 메뉴, 스크롤 인터랙션, 이메일 주소 복사
import { META } from './content.js';
import { render, header, footer, resolve, setMode } from './views.js';

const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const isStatic = root.dataset.mode === 'static';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const main = $('#main'), head = $('#head'), foot = $('#foot');
setMode(isStatic ? 'static' : 'hash');
let current = root.dataset.route || 'home';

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

/* ---------- 이메일 주소 복사 ---------- */
main.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = '복사했습니다'; }
  catch { getSelection().selectAllChildren($('.mail')); b.textContent = '주소를 선택해 두었습니다'; }
});

/* ---------- 페이지 이동 ---------- */
function meta(route) {
  const [t, d] = META[route]; document.title = t;
  for (const [s, v] of [['meta[name=description]', d], ['meta[property="og:title"]', t], ['meta[property="og:description"]', d]]) $(s)?.setAttribute('content', v);
}
function land(section, top = 0) {
  const el = section && document.getElementById(section);
  if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' }); else scrollTo({ top, behavior: 'instant' });
  onScroll();
}
function bind() { motion(); onScroll(); }
const spots = {}; let viaLink = false, lastKey = location.hash.slice(1);
function go() {
  const key = location.hash.slice(1);
  if (key === 'main') { main.focus(); return; }
  const { route, section } = resolve(key), top = viaLink ? 0 : spots[key] || 0; viaLink = false; lastKey = key;
  if (route === current) {
    if (section) { document.getElementById(section)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); } else scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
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
