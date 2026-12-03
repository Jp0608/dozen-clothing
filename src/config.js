// A loja como dado: marca, as quatro cores do hero, os acessórios que a sacola sugere e as regras de frete e
// parcelamento. Trocar de marca ou de produto é editar este arquivo e as fotos em public/img.

export const MARCA = {
  nome: 'DozeN',
  instagram: 'https://www.instagram.com/dozen.clothing/',
  cume: 12, // o número que a abertura conta (DozeN = doze)
  freteGratis: null, // [preencher] subtotal a partir do qual o frete sai grátis (R$); null = sem a barra de frete
  parcelas: null, // [preencher] em até N vezes sem juros; null = mostra [preencher]
  entrega: 'Prazo de entrega: [preencher]',
};

export const TAMANHOS = ['P', 'M', 'G', 'GG']; // [preencher] confirmar a grade de tamanhos

// O hero em quatro cores. fundo e tinta: a cor da tela e a do texto quando a cor está ativa.
// preco: null enquanto não houver preço (aparece "R$ [preencher]").
export const CORES = [
  {
    id: 'preto', titulo: 'Preto', produto: 'Oversized DozeN', slug: 'oversized', tipo: 'Camiseta oversized', preco: null,
    fundo: '#dcdfe3', tinta: '#121418', neve: 0,
    img: 'img/hero-preto.webp', mini: 'img/mini-preto.webp',
    linha: ['Algodão premium · caimento estruturado', 'Gola firme que não laceia · costura reforçada'],
  },
  {
    id: 'offwhite', titulo: 'Off-white', produto: 'Oversized DozeN', slug: 'oversized', tipo: 'Camiseta oversized', preco: null,
    fundo: '#8e9bb0', tinta: '#f7f8fa', neve: 0,
    img: 'img/hero-offwhite.webp', mini: 'img/mini-offwhite.webp',
    linha: ['Algodão premium · caimento estruturado', 'Logo DozeN no peito'],
  },
  {
    id: 'bordo', titulo: 'Bordô', produto: 'DozeN Bordada', slug: 'bordada', tipo: 'Camiseta bordada', preco: null,
    fundo: '#3b4454', tinta: '#f7f8fa', neve: 0,
    img: 'img/hero-bordo.webp', mini: 'img/mini-bordo.webp',
    linha: ['D O Z E N bordado em relevo', 'Tom sobre tom no peito'],
  },
  {
    id: 'caramelo', titulo: 'Caramelo', produto: 'Oversized DozeN', slug: 'oversized', tipo: 'Camiseta oversized', preco: null,
    fundo: '#23272e', tinta: '#f7f8fa', neve: 0,
    img: 'img/hero-caramelo.webp', mini: 'img/mini-caramelo.webp',
    linha: ['Algodão premium · caimento estruturado', 'Gola firme que não laceia · costura reforçada'],
  },
];

// O que a sacola sugere ("combina com"), na ordem desta lista, entre o que ainda não está nela.
export const ACESSORIOS = [
  { id: 'less-vermelho', nome: 'Less Vermelho', detalhe: 'Coleção Less · M', preco: null, img: 'img/prod-less-vermelho.webp' },
  { id: 'bordada-preto', nome: 'DozeN Bordada Preta', detalhe: 'Camiseta bordada · M', preco: null, img: 'img/prod-bordada-preto.webp' },
  { id: 'less-offwhite', nome: 'Less Off-white', detalhe: 'Coleção Less · M', preco: null, img: 'img/prod-less-offwhite.webp' },
];

const fmt = (v, casas) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas ?? (v % 1 ? 2 : 0), maximumFractionDigits: 2 });
// sem preço (null ou 0) o texto é "R$ [preencher]": nada de preço inventado
export const real = (v) => (v ? 'R$ ' + fmt(v) : 'R$ [preencher]');
export const realCentavos = (v) => (v ? 'R$ ' + fmt(v, 2) : 'R$ [preencher]');
export const parcelasTxt = (v) =>
  MARCA.parcelas ? (v ? `ou ${MARCA.parcelas}x de ${realCentavos(v / MARCA.parcelas)} sem juros` : `em até ${MARCA.parcelas}x sem juros`) : 'Parcelamento: [preencher]';
