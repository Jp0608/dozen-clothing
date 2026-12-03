// Abertura: o logo no meio e a altitude num contador de rodas, subindo com o carregamento de verdade, sobre duas
// portas na cor do fundo do hero. Nunca termina antes de MIN segundos (a curva mínima) nem antes de tudo chegar; não
// reage a gesto (é pré-carga). O hero já está pintado por baixo: no fim, logo e número sobem e somem, e as portas se
// abrem a partir de um fio diagonal no meio da tela (só transform, sem repintar nada); a cena do hero chega junto.
import { gsap } from './ease.js';
import { MARCA } from '../config.js';
import { precarga } from './precarga.js';
import { trava, solta } from './rolagem.js';

const MIN = 1.3; // s
const ANG = 7; // graus da faixa (as portas giram -ANG: a faixa sobe para a direita)
const CASAS = 2; // DozeN: conta até 12

export function abertura({ entrada }) {
  const html = document.documentElement;
  const el = document.querySelector('[data-abertura]');
  const imgs = [...document.querySelectorAll('.hero__modelo, .ficha__img, .hero__amostras img, .hero__marca img')];
  const carga = precarga(imgs);
  if (!html.classList.contains('js')) html.classList.remove('abrindo');
  if (!html.classList.contains('abrindo')) {
    el?.remove();
    entrada(true);
    return;
  }

  trava();
  scrollTo(0, 0);
  const marca = el.querySelector('.abertura__marca');
  const alt = el.querySelector('.abertura__alt');
  const [cima, baixo] = el.querySelectorAll('.porta');
  const odo = rodas(el.querySelector('[data-odo]'));
  gsap.set([marca, alt, cima, baixo], { x: 0, y: 0 });
  gsap.fromTo(marca, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'n-out' });
  gsap.fromTo(alt, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, ease: 'n-out', delay: 0.08 });

  const t0 = performance.now();
  let mostrado = 0;
  let chegou = false;
  carga.pronto.then(() => { chegou = true; });
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    const piso = 1 - Math.pow(1 - Math.min(1, t / MIN), 3);
    const alvo = Math.min(chegou ? 1 : carga.progresso() * 0.97, piso);
    mostrado += (alvo - mostrado) * 0.16;
    if (alvo === 1 && 1 - mostrado < 0.0008) mostrado = 1;
    odo(mostrado * MARCA.cume);
    if (mostrado === 1) { gsap.ticker.remove(tick); sai(); }
  };
  gsap.ticker.add(tick);

  function sai() {
    // quanto cada porta anda (no eixo dela, perpendicular à faixa) para a tela ficar inteira descoberta
    const rad = (ANG * Math.PI) / 180;
    const meia = (innerHeight / 2) * Math.cos(rad) + (innerWidth / 2) * Math.sin(rad) + 24;
    const tl = gsap.timeline({ delay: 0.12 });
    tl.to(marca, { opacity: 0, y: -18, scale: 0.98, duration: 0.34, ease: 'n-in' });
    tl.to(alt, { opacity: 0, y: -12, duration: 0.3, ease: 'n-in' }, '<0.04');
    tl.addLabel('abre', '-=0.06');
    tl.to(cima, { y: -meia, duration: 1, ease: 'n-io' }, 'abre');
    tl.to(baixo, { y: meia, duration: 1, ease: 'n-io' }, 'abre');
    tl.add(() => performance.mark('dozen-abre'), 'abre');
    tl.add(() => entrada(false), 'abre+=0.08');
    tl.add(() => { html.classList.remove('abrindo'); el.remove(); solta(); }, 'abre+=1.05');
  }
}

// o contador de rodas: cada casa é uma fita 0–9 (+0) que desliza; a casa de baixo gira contínua e cada casa de cima só
// anda quando todas as de baixo estão no 9 (como num hodômetro). Casas à esquerda que ainda são zero ficam apagadas.
function rodas(raiz) {
  const fita = '<span class="odo__fita">' + '01234567890'.split('').map((d) => `<span>${d}</span>`).join('') + '</span>';
  raiz.innerHTML = '';
  const casas = [];
  for (let k = CASAS - 1; k >= 0; k--) {
    const c = document.createElement('span');
    c.className = 'odo__casa';
    c.innerHTML = fita;
    raiz.append(c);
    casas[k] = { el: c, fita: c.firstChild };
    if (k === 3) {
      const p = document.createElement('span');
      p.className = 'odo__ponto';
      p.textContent = '.';
      raiz.append(p);
      casas.ponto = p;
    }
  }
  let ultimo = -1;
  return (v) => {
    if (Math.abs(v - ultimo) < 0.002) return;
    ultimo = v;
    for (let k = 0; k < CASAS; k++) {
      const base = 10 ** k;
      let pos;
      if (k === 0) pos = v % 10;
      else {
        const digito = Math.floor(v / base) % 10;
        const resto = v % base; // o que as casas de baixo marcam
        const volta = resto > base - 1 ? resto - (base - 1) : 0; // só no último giro da casa de baixo
        pos = digito + volta;
      }
      casas[k].fita.style.transform = `translate3d(0, ${(-pos).toFixed(4)}em, 0)`;
      casas[k].el.classList.toggle('is-apagado', v < base && k > 0);
    }
    casas.ponto?.classList.toggle('is-apagado', v < 1000);
  };
}
