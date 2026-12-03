// "Quem sobe / sabe": presa à rolagem, a janela da foto cresce do centro até cobrir a tela de borda a borda (os cantos
// vão de 28 px a zero) e a foto dentro dela recua (zoom para fora). Num marco, as letras das duas frases se espalham e
// somem, por tempo, cada uma para o seu lado; voltando para cima do marco, elas voltam.
import { gsap, ScrollTrigger } from './ease.js';

export function sobe() {
  const s = document.querySelector('.sobe');
  if (!s) return;
  const janela = s.querySelector('.sobe__janela');
  const img = s.querySelector('.sobe__img');
  const letras = [...s.querySelectorAll('.sobe__frase .l')];
  const reduz = document.documentElement.classList.contains('reduzido');
  if (reduz) return;
  const S0 = 0.3; // a janela começa com 30% da tela
  const canto = (sc, p) => { janela.style.borderRadius = `${((28 * (1 - p)) / sc).toFixed(2)}px`; };
  const st = { p: 0 };
  canto(S0, 0);
  gsap.set(janela, { scale: S0 });
  gsap.set(img, { scale: 1.3 });
  gsap.to(st, {
    p: 1, ease: 'none',
    scrollTrigger: { trigger: s, start: 'top top', end: () => `bottom-=${Math.round(innerHeight * 0.6)} bottom`, scrub: 0.6, invalidateOnRefresh: true },
    onUpdate: () => {
      const e = st.p < 0.5 ? 4 * st.p ** 3 : 1 - (-2 * st.p + 2) ** 3 / 2; // easeInOutCubic
      const sc = S0 + (1 - S0) * e;
      gsap.set(janela, { scale: sc });
      gsap.set(img, { scale: 1.3 - 0.3 * e });
      canto(sc, e);
    },
  });
  // o destino de cada letra: para fora (as da esquerda para a esquerda), um pouco para cima ou para baixo
  const destinos = letras.map((l, i) => {
    const b = l.closest('.sobe__frase--b');
    const lado = b ? 1 : -1;
    return { x: lado * (60 + Math.random() * 220), y: -30 + Math.random() * 70, r: (Math.random() - 0.5) * 30, d: Math.random() * 0.25 };
  });
  let espalhou = false;
  const espalha = (sim) => {
    if (sim === espalhou) return;
    espalhou = sim;
    letras.forEach((l, i) => {
      const d = destinos[i];
      gsap.to(l, sim
        ? { x: d.x, y: d.y, rotation: d.r, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'n-out', delay: d.d, overwrite: true }
        : { x: 0, y: 0, rotation: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'n-out', delay: d.d * 0.5, overwrite: true });
    });
  };
  ScrollTrigger.create({ trigger: s, start: () => `top+=${Math.round(innerHeight * 0.12)} top`, invalidateOnRefresh: true, onEnter: () => espalha(true), onLeaveBack: () => espalha(false) });
}
