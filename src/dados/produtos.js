// O catálogo da loja, num lugar só. Quem lê: scripts/paginas.mjs (gera uma página estática por produto em
// produto/<slug>/index.html e os cartões da home) e o JS das páginas de produto (cores, tamanhos, fotos, sacola).
// Cada cor tem o mesmo número de fotos, na mesma ordem (a troca de cor troca foto por foto). Fotos em public/img (WebP): look = a foto principal; det- = detalhe; costas- = de costas. As que não existem em
// public/img ficam de fora da página (o gerador confere).
// preco: null = ainda sem preço (a loja mostra "R$ [preencher]"). Nada aqui é inventado: o que falta é [preencher].

export const COLECAO = 'DozeN®';

export const GARANTIAS = {
  roupa: ['Frete: [preencher]', 'Trocas e devoluções: [preencher]', 'Peças exclusivas DozeN®'],
};

const LETRAS = ['P', 'M', 'G', 'GG']; // [preencher] confirmar a grade

const FICHA_OVERSIZED = [['Modelagem', 'Oversized'], ['Tecido', 'Algodão premium'], ['Gola', 'Firme, não laceia'], ['Costura', 'Reforçada'], ['Caimento', 'Estruturado'], ['Composição e gramatura', '[preencher]'], ['Lavagem', '[preencher]']];

export const PRODUTOS = [
  {
    slug: 'oversized', nome: 'Oversized DozeN', tipo: 'Camiseta oversized', grupo: 'roupa', tamanhos: LETRAS,
    desc: 'A modelagem oversized da DozeN: algodão premium, gola firme que não laceia, costura reforçada e caimento estruturado. O logo DozeN no peito.',
    ficha: FICHA_OVERSIZED,
    cores: [
      { id: 'preto', nome: 'Preto', hex: '#121418', preco: null, fundo: '#dcdfe3', card: 'prod-hero-preto', fotos: [['look', 'hero-preto', 'Look'], ['detalhe', 'det-oversized-preto', 'Detalhe'], ['costas', 'costas-oversized-preto', 'Outra vista']] },
      { id: 'offwhite', nome: 'Off-white', hex: '#ece6d6', preco: null, fundo: '#8e9bb0', card: 'prod-sentado-offwhite', fotos: [['look', 'hero-offwhite', 'Look'], ['detalhe', 'prod-sentado-offwhite', 'Detalhe'], ['costas', 'look-5', 'Outra vista']] },
      { id: 'caramelo', nome: 'Caramelo', hex: '#c08a4e', preco: null, fundo: '#23272e', card: 'prod-rua-caramelo', fotos: [['look', 'hero-caramelo', 'Look'], ['detalhe', 'det-oversized-caramelo', 'Detalhe'], ['costas', 'det-rua-caramelo', 'Outra vista']] },
    ],
  },
  {
    slug: 'bordada', nome: 'DozeN Bordada', tipo: 'Camiseta bordada', grupo: 'roupa', tamanhos: LETRAS, selo: 'Bordado',
    desc: 'D O Z E N bordado em relevo no peito. No bordô, tom sobre tom; no preto, em branco.',
    ficha: [['Estampa', 'Bordado em relevo'], ['Tecido', '[preencher]'], ['Composição e gramatura', '[preencher]'], ['Lavagem', '[preencher]']],
    cores: [
      { id: 'bordo', nome: 'Bordô', hex: '#5e1a24', preco: null, fundo: '#3b4454', card: 'prod-hero-bordo', fotos: [['look', 'hero-bordo', 'Look'], ['detalhe', 'det-bordada-bordo', 'A peça'], ['costas', 'costas-bordada-bordo', 'O bordado']] },
      { id: 'preto', nome: 'Preto', hex: '#121418', preco: null, fundo: '#dcdfe3', card: 'prod-bordada-preto', fotos: [['look', 'prod-bordada-preto', 'Look'], ['detalhe', 'look-1', 'A peça'], ['costas', 'det-bordada-preto', 'O bordado']] },
    ],
  },
  {
    slug: 'less', nome: 'Less', tipo: 'Coleção Less', grupo: 'roupa', tamanhos: LETRAS, selo: 'Coleção',
    desc: 'A coleção Less: logo DozeN pequeno no peito e etiqueta Less. Em vermelho, off-white, preto e bordô.',
    ficha: [['Estampa', 'Logo DozeN pequeno'], ['Etiqueta', 'DozeN · Less'], ['Tecido', '[preencher]'], ['Composição e gramatura', '[preencher]'], ['Lavagem', '[preencher]']],
    cores: [
      { id: 'vermelho', nome: 'Vermelho', hex: '#c8202a', preco: null, fundo: '#dcdfe3', card: 'prod-less-vermelho', fotos: [['look', 'prod-less-vermelho', 'A peça'], ['detalhe', 'costas-less', 'Etiqueta'], ['costas', 'det-less', 'A coleção']] },
      { id: 'offwhite', nome: 'Off-white', hex: '#ece6d6', preco: null, fundo: '#dcdfe3', card: 'prod-less-offwhite', fotos: [['look', 'prod-less-offwhite', 'A peça'], ['detalhe', 'costas-less', 'Etiqueta'], ['costas', 'det-less', 'A coleção']] },
      { id: 'preto', nome: 'Preto', hex: '#121418', preco: null, fundo: '#dcdfe3', card: 'prod-less', fotos: [['look', 'det-less', 'A peça'], ['detalhe', 'costas-less', 'Etiqueta'], ['costas', 'look-12', 'A coleção']] },
      { id: 'bordo', nome: 'Bordô', hex: '#5e1a24', preco: null, fundo: '#dcdfe3', card: 'prod-less', fotos: [['look', 'det-less', 'A peça'], ['detalhe', 'costas-less', 'Etiqueta'], ['costas', 'look-12', 'A coleção']] },
    ],
  },
];

// Os cartões da home, na ordem: [slug, cor]. O destaque fica fora (src/sections/colecao.html).
export const VITRINE = [
  ['oversized', 'preto'], ['oversized', 'caramelo'], ['bordada', 'bordo'], ['less', 'vermelho'],
  ['oversized', 'offwhite'], ['bordada', 'preto'], ['less', 'offwhite'], ['less', 'preto'],
];

export const precoDe = (p) => {
  const ps = p.cores.map((c) => c.preco).filter(Boolean);
  return ps.length ? Math.min(...ps) : null;
};
