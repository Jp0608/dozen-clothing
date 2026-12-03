// Trilho dos acessórios (computador): anda de lado com a rolagem enquanto a seção passa (a prévia gravada rolando mostra
// o trilho inteiro) e dá para arrastar e soltar com embalo por cima disso. No celular é uma fileira nativa de arrastar. No computador o cursor vira um círculo "Arraste" em
// cima do trilho. Um arraste de mais de 6 px não vira clique; o foco do teclado traz o cartão para a tela.
import { gsap, ScrollTrigger, limita, desktop } from './ease.js';

export function trilho() {
  const raiz = document.querySelector('[data-trilho]');
  if (!raiz) return;
  const fila = raiz.querySelector('[data-fila]');
  // no celular a fileira rola de lado pelo dedo (overflow e encaixe no CSS): nada de trilho preso à rolagem
  if (!desktop()) return;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let D = 0; // quanto a fila passa da tela
  let base = 0; // parte da rolagem (0 a -D)
  let extra = 0; // parte do arraste
  let x = 0, v = 0, segurando = false, x0 = 0, e0 = 0, ultimo = 0, tUlt = 0, andou = 0;
  // a seção fica presa enquanto o trilho corre: a altura dela é a tela + o caminho do trilho + o trecho em que a
  // seção seguinte sobe por cima (o trilho já parou ali)
  const secao = raiz.closest('.acessorios');
  const caminho = () => Math.max(innerHeight * 0.6, D * 1.15);
  const mede = () => {
    D = Math.max(0, fila.scrollWidth - raiz.clientWidth);
    secao.style.height = `${Math.round(innerHeight + caminho() + innerHeight * 0.6)}px`;
  };
  mede();
  addEventListener('resize', mede);
  ScrollTrigger.create({ trigger: secao, start: 'top top', end: () => `+=${caminho()}`, onUpdate: (st) => { base = -st.progress * D; }, invalidateOnRefresh: true });
  const alvo = () => limita(base + extra, -D, 0);
  gsap.ticker.add(() => {
    if (!segurando && Math.abs(v) > 0.05) { extra += v; v *= 0.93; }
    // o arraste não deixa a soma passar das pontas
    const a = alvo();
    if (a === 0 || a === -D) extra = a - base;
    if (Math.abs(a - x) < 0.05) return;
    x += (a - x) * 0.14;
    fila.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
  });

  raiz.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.card__tam, .fav')) return;
    segurando = true; andou = 0; v = 0;
    x0 = e.clientX; e0 = extra; ultimo = e.clientX; tUlt = performance.now();
    raiz.setPointerCapture(e.pointerId);
    raiz.classList.add('is-arrasto');
    cursor?.classList.add('is-segura');
  });
  raiz.addEventListener('pointermove', (e) => {
    if (cursor) gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.25, ease: 'n-out', overwrite: 'auto' });
    if (!segurando) return;
    const dx = e.clientX - x0;
    andou = Math.max(andou, Math.abs(dx));
    extra = e0 + dx;
    const agora = performance.now();
    v = ((e.clientX - ultimo) / Math.max(8, agora - tUlt)) * 16;
    ultimo = e.clientX; tUlt = agora;
  });
  const solta = () => {
    if (!segurando) return;
    segurando = false;
    raiz.classList.remove('is-arrasto');
    cursor?.classList.remove('is-segura');
  };
  raiz.addEventListener('pointerup', solta);
  raiz.addEventListener('pointercancel', solta);
  raiz.addEventListener('click', (e) => { if (andou > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  raiz.addEventListener('focusin', (e) => {
    const item = e.target.closest('.trilho__item');
    if (!item) return;
    const r = item.getBoundingClientRect();
    const c = raiz.getBoundingClientRect();
    if (r.left < c.left) extra += c.left - r.left + 20;
    else if (r.right > c.right) extra -= r.right - c.right + 20;
  });

  let cursor = null;
  if (mouse) {
    cursor = document.createElement('div');
    cursor.className = 'cursor-arraste';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = 'Arraste';
    document.body.append(cursor);
    raiz.addEventListener('pointerenter', (e) => { gsap.set(cursor, { x: e.clientX, y: e.clientY }); cursor.classList.add('is-on'); });
    raiz.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    // em cima do painel de compra o cursor volta ao normal
    raiz.addEventListener('pointerover', (e) => cursor.classList.toggle('is-on', !e.target.closest('.card__tam, .fav')));
    addEventListener('scroll', () => { if (cursor.classList.contains('is-on') && !raiz.matches(':hover')) cursor.classList.remove('is-on'); }, { passive: true });
  }
}
