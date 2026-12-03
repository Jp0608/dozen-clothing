// Hero: a camiseta DozeN em quatro cores, numa cena em camadas (luz, cordilheira, logo de neve, neve do fundo, névoa, modelo,
// névoa da frente, flocos grandes) que anda com o mouse (profundidade.js).
// Entrada (quando as portas da abertura abrem): a câmera recua de perto, a cordilheira e o logo saem do desfoque, a
// modelo dá um passo à frente, a neve começa, o título vira de pé letra a letra e o resto chega em degraus.
// Troca de cor: o título tomba para trás, um círculo na cor do fundo novo cresce da ficha (cada texto troca de cor
// quando o círculo passa por ele), a câmera dá um tranco curto, uma rajada de neve cruza a tela e a modelo troca por
// baixo do miolo dela, saindo do desfoque; o preço rola e o título novo vira de pé.
import { gsap, ScrollTrigger } from './ease.js';
import { CORES, real } from '../config.js';
import { neve as criaNeve } from './neve.js';
import { rajada as criaRajada } from './rajada.js';
import { profundidade } from './profundidade.js';

// o que muda junto com o fundo em cada cor
const VARS = {
  preto: { vidro: 'rgb(18 20 24 / 0.06)', ativo: 'rgb(255 255 255 / 0.7)', topo: 'rgb(18 20 24 / 0.07)', luz: 'rgb(255 255 255 / 0.62)', serra: 'rgb(0 0 0 / 0)', nevoa: 'rgb(246 247 249 / 0.92)', frente: 'rgb(246 247 249 / 0.55)', marca: 0.96 },
  offwhite: { vidro: 'rgb(247 248 250 / 0.14)', ativo: 'rgb(247 248 250 / 0.32)', topo: 'rgb(247 248 250 / 0.16)', luz: 'rgb(255 255 255 / 0.3)', serra: 'rgb(0 0 0 / 0)', nevoa: 'rgb(230 235 242 / 0.6)', frente: 'rgb(230 235 242 / 0.34)', marca: 0.62 },
  bordo: { vidro: 'rgb(247 248 250 / 0.08)', ativo: 'rgb(247 248 250 / 0.2)', topo: 'rgb(247 248 250 / 0.1)', luz: 'rgb(178 192 212 / 0.24)', serra: 'rgb(0 0 0 / 0)', nevoa: 'rgb(160 175 196 / 0.26)', frente: 'rgb(160 175 196 / 0.14)', marca: 0.32 },
  caramelo: { vidro: 'rgb(247 248 250 / 0.07)', ativo: 'rgb(247 248 250 / 0.18)', topo: 'rgb(247 248 250 / 0.09)', luz: 'rgb(178 192 212 / 0.17)', serra: 'rgb(0 0 0 / 0)', nevoa: 'rgb(160 175 196 / 0.2)', frente: 'rgb(160 175 196 / 0.11)', marca: 0.25 },
};
const PERSP = 700; // perspectiva das letras que viram

export function hero({ sacola }) {
  const el = document.querySelector('[data-hero]');
  const topo = document.querySelector('[data-topo]');
  const cena = el.querySelector('[data-cena]');
  const tinta = el.querySelector('[data-tinta]');
  const peNovo = el.querySelector('[data-pe-novo]'); // celular: o degradê do pé na cor nova, recortado junto com o fundo
  const nome = el.querySelector('[data-nome]');
  const preco = el.querySelector('[data-preco]');
  const linha = el.querySelector('[data-linha]');
  const fichas = [...el.querySelectorAll('[data-cor]')];
  const tams = [...el.querySelectorAll('[data-tam]')];
  const dicaEl = el.querySelector('[data-dica]');
  const add = el.querySelector('[data-adicionar]');
  const detalhes = el.querySelector('[data-detalhes]');
  const tipoEl = el.querySelector('[data-tipo]');
  const caixaModelos = el.querySelector('.hero__modelos');
  const modelos = Object.fromEntries([...el.querySelectorAll('[data-modelo]')].map((i) => [i.dataset.modelo, i]));
  const tingidos = [...el.querySelectorAll('[data-tinge]'), topo];
  const neveFundo = criaNeve(el.querySelector('[data-neve="fundo"]'), 'fundo');
  const neveFrente = criaNeve(el.querySelector('[data-neve="frente"]'), 'frente');
  const vento = criaRajada(el.querySelector('[data-rajada]'));
  const prof = profundidade(el);
  gsap.set(caixaModelos, { xPercent: -50, x: 0 }); // o GSAP passa a ser dono do transform da caixa da modelo

  let atual = 0;
  let tamanho = null;
  let tl = null;
  let pendente = null;

  const letras = (txt) => {
    nome.textContent = '';
    return [...txt].map((c) => {
      const s = document.createElement('span');
      s.className = 'l';
      s.textContent = c === ' ' ? ' ' : c;
      nome.append(s);
      return s;
    });
  };
  const pinta = (c, { fundo = true } = {}) => {
    const v = VARS[c.id];
    if (fundo) el.style.setProperty('--hero-fundo', c.fundo);
    const props = { '--hero-tinta': c.tinta, '--vidro': v.vidro, '--vidro-ativo': v.ativo, '--luz': v.luz, '--serra': v.serra, '--nevoa': v.nevoa, '--nevoa-frente': v.frente, '--marca-a': String(v.marca) };
    for (const [k, val] of Object.entries(props)) el.style.setProperty(k, val);
    topo.style.setProperty('--vidro-topo', v.topo);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.fundo);
  };
  const neveEm = (d, dur) => { neveFundo.densidade(d, dur); neveFrente.densidade(d, dur); };

  letras(CORES[0].titulo);
  pinta(CORES[0]);
  topo.style.setProperty('--t', CORES[0].tinta);

  // ENTRADA
  function entrada(imediato) {
    const ls = [...nome.children];
    const resto = [...el.querySelectorAll('[data-entra]')];
    if (imediato) {
      gsap.set([...ls, ...resto, ...fichas], { clearProps: 'opacity,transform,filter' });
      neveEm(CORES[0].neve, 0.01);
      return;
    }
    const marcaImg = el.querySelector('.hero__marca img');
    const serra = el.querySelector('.hero__serra');
    const nevoas = el.querySelectorAll('.hero__nevoa');
    gsap.fromTo(cena, { scale: 1.13 }, { scale: 1, duration: 2, ease: 'n-out', clearProps: 'transform' });
    gsap.fromTo(serra, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.8, ease: 'n-out', delay: 0.1, clearProps: 'transform,opacity' });
    gsap.fromTo(marcaImg, { opacity: 0, scale: 1.1, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, ease: 'n-out', delay: 0.12, clearProps: 'all' });
    gsap.fromTo(nevoas, { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'n-out', delay: 0.2, clearProps: 'opacity' });
    gsap.fromTo(caixaModelos, { y: 54, scale: 1.05 }, { y: 0, scale: 1, duration: 1.8, ease: 'n-out', delay: 0.04 });
    neveEm(CORES[0].neve, 2.4);
    gsap.fromTo(ls, { yPercent: 104, rotationX: -88, opacity: 0, filter: 'blur(10px)' },
      { yPercent: 0, rotationX: 0, opacity: 1, filter: 'blur(0px)', transformPerspective: PERSP, duration: 1.2, ease: 'n-out', stagger: 0.06, delay: 0.42, clearProps: 'filter' });
    gsap.fromTo(resto, { opacity: 0, y: 24, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.05, ease: 'n-out', stagger: 0.08, delay: 0.66, clearProps: 'transform,filter' });
    gsap.fromTo(fichas, { opacity: 0, x: 42, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1.1, ease: 'n-out', stagger: 0.075, delay: 0.56, clearProps: 'transform,filter,opacity' });
    gsap.fromTo(topo.children, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1, ease: 'n-out', stagger: 0.07, delay: 0.5, clearProps: 'transform,opacity' });
  }

  // o preço do botão rola: o velho sobe e some, o novo vem de baixo
  const rolaPreco = (txt) => {
    const s = preco.firstElementChild;
    gsap.to(s, {
      yPercent: -100, opacity: 0, duration: 0.2, ease: 'n-in', overwrite: true,
      onComplete: () => { s.textContent = txt; gsap.fromTo(s, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'n-out' }); },
    });
  };

  // TROCA DE COR
  // Tudo anda pela borda do círculo: a nuvem de neve vai presa a ela (cobre a fronteira entre a cor antiga e a nova) e
  // cada peça troca quando a borda passa por ela, por baixo da neve: o texto muda de cor, a modelo troca, a cena
  // (névoa, luz, cordilheira, logo) muda de tom, o título novo vira de pé e a linha de baixo volta. Nenhum ponto da
  // tela mostra a cor antiga depois que a borda passou.
  function troca(i, origem) {
    if (i === atual) return;
    if (tl?.isActive()) { pendente = [i, origem]; return; }
    const de = CORES[atual];
    const para = CORES[i];
    atual = i;
    fichas.forEach((f, k) => { f.classList.toggle('is-ativa', k === i); f.setAttribute('aria-checked', String(k === i)); f.tabIndex = k === i ? 0 : -1; });

    const r = el.querySelector('[data-hero-fixo]').getBoundingClientRect();
    const o = (origem.querySelector('.ficha__img') || origem).getBoundingClientRect();
    const cx = o.left + o.width / 2 - r.left;
    const cy = o.top + o.height / 2 - r.top;
    const R = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy)) + 24;
    // a cor cobre a tela em R, mas a borda segue reta até a neve presa a ela sair inteira pela esquerda
    const fim = Math.max(R, cx + vento.rastro());
    const ate = (b, fy = 0.5) => Math.hypot(b.left + b.width / 2 - r.left - cx, b.top + b.height * fy - r.top - cy);
    // texto: cada um segura a cor antiga até a borda chegar nele
    const alvos = tingidos.map((t) => ({ t, d: ate(t.getBoundingClientRect()), feito: false }));
    for (const a of alvos) a.t.style.setProperty('--t', de.tinta);
    const dModelo = ate(caixaModelos.getBoundingClientRect(), 0.45);
    const dTitulo = ate(nome.getBoundingClientRect()) + 40;
    const dLinha = ate(linha.getBoundingClientRect()) + 30;
    let modeloFeito = false, cenaFeita = false, tituloFeito = false, linhaFeita = false;

    const velho = modelos[de.id];
    const novo = modelos[para.id];
    const trocaModelo = () => {
      gsap.killTweensOf([velho, novo]);
      gsap.set(velho, { zIndex: 1, opacity: 1 });
      novo.classList.add('is-ativa');
      gsap.fromTo(novo, { zIndex: 2, opacity: 0, scale: 1.04, filter: 'blur(12px)' }, {
        opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.38, ease: 'n-out',
        onComplete: () => { velho.classList.remove('is-ativa'); gsap.set([velho, novo], { clearProps: 'all' }); },
      });
    };
    const t0 = performance.now();
    const entraTitulo = () => {
      // o título velho precisa ter saído (0,45 s) antes do novo subir
      const espera = Math.max(0, 0.3 - (performance.now() - t0) / 1000);
      gsap.delayedCall(espera, () => {
        gsap.killTweensOf(nome.children);
        const novas = letras(para.titulo);
        gsap.fromTo(novas, { yPercent: 100, rotationX: -82, opacity: 0, filter: 'blur(10px)' },
          { yPercent: 0, rotationX: 0, opacity: 1, filter: 'blur(0px)', transformPerspective: PERSP, duration: 0.6, ease: 'n-out', stagger: 0.035, clearProps: 'filter' });
      });
    };

    tinta.style.background = para.fundo;
    peNovo.style.setProperty('--pe-cor', para.fundo);
    detalhes.setAttribute('href', `produto/${para.slug}/#${para.id}`);
    detalhes.dataset.label = `${para.produto} ${para.titulo}`;
    if (tipoEl) tipoEl.textContent = `${para.produto} · ${para.tipo.toLowerCase()}`;
    const st = { r: 0 };
    gsap.killTweensOf(nome.children);
    gsap.to([...nome.children], { yPercent: -100, rotationX: 78, opacity: 0, filter: 'blur(8px)', transformPerspective: PERSP, duration: 0.28, ease: 'n-in', stagger: 0.02 });
    gsap.to(linha, { opacity: 0, y: -6, filter: 'blur(4px)', duration: 0.18, ease: 'n-in', overwrite: true });
    rolaPreco(real(para.preco));
    neveFundo.sopro(-1300, 1);
    neveFrente.sopro(-1800, 1);
    vento.sopra({ centro: () => cx - st.r, ativo: () => st.r < fim - 1, meioY: 0.55 });
    // a câmera dá um tranco curto para a frente com a rajada e volta
    gsap.timeline().to(cena, { scale: 1.03, duration: 0.3, ease: 'n-out' }).to(cena, { scale: 1, duration: 0.6, ease: 'n-io', clearProps: 'transform' });

    tl = gsap.timeline({
      onComplete: () => {
        el.style.setProperty('--hero-fundo', para.fundo);
        tinta.style.clipPath = '';
        peNovo.style.clipPath = '';
        if (!modeloFeito) trocaModelo();
        if (!cenaFeita) { pinta(para, { fundo: false }); neveEm(para.neve, 1.1); }
        if (!tituloFeito) entraTitulo();
        if (!linhaFeita) { linha.innerHTML = para.linha.join('<br>'); gsap.to(linha, { opacity: 0.86, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'n-out', clearProps: 'filter,transform' }); }
        for (const a of alvos) if (a.t !== topo) a.t.style.removeProperty('--t');
        if (pendente) { const [k, f] = pendente; pendente = null; troca(k, f); }
      },
    });
    tl.to(st, {
      r: fim, duration: 0.78, ease: 'n-vento', delay: 0.02,
      onUpdate() {
        tinta.style.clipPath = peNovo.style.clipPath = `circle(${Math.min(st.r, R).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        for (const a of alvos) if (!a.feito && st.r >= a.d) { a.feito = true; a.t.style.setProperty('--t', para.tinta); }
        if (!cenaFeita && st.r >= dModelo * 0.85) { cenaFeita = true; pinta(para, { fundo: false }); neveEm(para.neve, 0.7); }
        if (!modeloFeito && st.r >= dModelo) { modeloFeito = true; trocaModelo(); }
        if (!tituloFeito && st.r >= dTitulo) { tituloFeito = true; entraTitulo(); }
        if (!linhaFeita && st.r >= dLinha) {
          linhaFeita = true;
          linha.innerHTML = para.linha.join('<br>');
          gsap.to(linha, { opacity: 0.86, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'n-out', overwrite: true, clearProps: 'filter,transform' });
        }
      },
    });
  }
  fichas.forEach((f, i) => {
    f.tabIndex = i === 0 ? 0 : -1;
    f.addEventListener('click', () => troca(i, f));
    f.addEventListener('keydown', (e) => {
      const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      const k = (i + passo + fichas.length) % fichas.length;
      fichas[k].focus();
      troca(k, fichas[k]);
    });
  });

  // TAMANHO
  const marcaTam = (b) => {
    tamanho = b.dataset.tam;
    tams.forEach((t) => { t.setAttribute('aria-checked', String(t === b)); t.tabIndex = t === b ? 0 : -1; });
    dicaEl.textContent = 'Tamanho';
    dicaEl.classList.remove('is-dica');
  };
  tams.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => marcaTam(b));
    b.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      const k = (i + passo + tams.length) % tams.length;
      tams[k].focus();
      marcaTam(tams[k]);
    });
  });
  let dicaTempo = 0;
  const dica = () => {
    dicaEl.textContent = 'Escolha o tamanho';
    dicaEl.classList.add('is-dica');
    gsap.fromTo(tams, { x: -5 }, { x: 0, duration: 0.7, ease: 'elastic.out(1, 0.32)', stagger: 0.035, clearProps: 'transform' });
    tams[0].focus({ preventScroll: true });
    clearTimeout(dicaTempo);
    dicaTempo = setTimeout(() => { if (!tamanho) { dicaEl.textContent = 'Tamanho'; dicaEl.classList.remove('is-dica'); } }, 2600);
  };

  // ADICIONAR: o cartão nasce no peito da modelo e voa até a sacola
  add.addEventListener('click', () => {
    if (!tamanho) { dica(); return; }
    const c = CORES[atual];
    const m = modelos[c.id].getBoundingClientRect();
    sacola.adiciona(
      { chave: `${c.slug}-${c.id}-${tamanho}`, nome: `${c.produto} ${c.titulo}`, detalhe: `${c.tipo} · ${tamanho}`, preco: c.preco, img: c.img, fundo: c.fundo, tipo: 'roupa' },
      { de: { x: m.left + m.width * 0.5, y: m.top + m.height * 0.5 } },
    );
  });

  // coberto pela coleção, o hero para de desenhar (a neve e a profundidade); volta quando ela desce
  const pausa = (sim) => { neveFundo.pausa(sim); neveFrente.pausa(sim); prof?.pausa(sim); };
  ScrollTrigger.create({ trigger: '.colecao', start: 'top top', onEnter: () => pausa(true), onLeaveBack: () => pausa(false) });

  // escolher uma cor de fora (o "Comprar Cromo" da coleção, o "Comprar Sérac" da jaqueta solta)
  const escolhe = (id) => { const i = CORES.findIndex((c) => c.id === id); if (i >= 0) troca(i, fichas[i]); };

  return { entrada, escolhe };
}
