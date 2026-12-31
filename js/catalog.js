/* ==========================================================================
   SERVIÇOS, GALERIA E PERGUNTAS DO ORÇAMENTO — NS Serralharia (Sintra)
   --------------------------------------------------------------------------
   Textos em português de Portugal. Serviços tirados dos anúncios da NS no
   Marketplace; fotografias reais dos anúncios (ficaram de fora a imagem
   marcada como "Conteúdo de IA" e as montagens com texto).
   Para acrescentar um serviço: imagens em assets/img (grande + "-sm") e um
   item em SERVICES. "form" escolhe as perguntas de SERVICE_FIELDS.
   ========================================================================== */
(function (root) {
  'use strict';

  const img = (name, alt) => ({ src: `assets/img/${name}.webp`, sm: `assets/img/${name}-sm.webp`, alt });

  const SERVICES = [
    {
      id: 'portoes',
      name: 'Portões',
      form: 'portao',
      featured: true,
      short: 'Portões de abrir e de correr, fabricados e instalados por medida.',
      description: 'Fabrico e instalação de portões de abrir e de correr, feitos à medida da entrada. Nas fotografias, uma porta em metal verde com chapa na parte de baixo e uma folha de portão em fabrico na oficina.',
      features: ['Portões de abrir e de correr', 'Fabrico e instalação', 'Feitos à medida'],
      images: [
        img('portao-verde', 'Porta de portão em metal verde com grade e chapa'),
        img('portao-fabrico', 'Folha de portão verde em fabrico sobre cavaletes')
      ]
    },
    {
      id: 'gradeamentos',
      name: 'Gradeamentos, guardas e corrimãos',
      form: 'gradeamento',
      featured: true,
      short: 'Gradeamentos para terraços e varandas, guardas de escada e corrimãos.',
      description: 'Gradeamentos para terraços e varandas, guardas de escada e corrimãos em metal. Nas fotografias, gradeamentos pretos com desenho geométrico instalados num terraço e numa escada exterior.',
      features: ['Terraços e varandas', 'Guardas de escada', 'Corrimãos'],
      images: [
        img('gradeamento-terraco', 'Gradeamento preto com desenho geométrico num terraço'),
        img('gradeamento-escada', 'Gradeamento preto junto a uma escada exterior'),
        img('guarda-escada-cobertura', 'Guarda de escada em metal preto num terraço')
      ]
    },
    {
      id: 'vedacoes',
      name: 'Vedações',
      form: 'vedacao',
      short: 'Vedações em painel de rede metálica para terrenos e moradias.',
      description: 'Vedações para terrenos, moradias e empresas. Na fotografia, uma vedação em painéis de rede metálica verde instalada sobre um muro.',
      features: ['Painéis de rede metálica', 'Instalação sobre muro', 'Terrenos, moradias e empresas'],
      images: [
        img('vedacao-rede', 'Vedação em painéis de rede verde sobre um muro')
      ]
    },
    {
      id: 'coberturas',
      name: 'Coberturas e estruturas metálicas',
      form: 'cobertura',
      featured: true,
      short: 'Coberturas em chapa, telhados e estruturas metálicas.',
      description: 'Coberturas e telhados em chapa e estruturas metálicas. Nas fotografias, uma cobertura em chapa com remate lateral e uma estrutura metálica no topo de uma moradia.',
      features: ['Coberturas em chapa', 'Telhados', 'Estruturas metálicas'],
      images: [
        img('cobertura-chapa', 'Cobertura em chapa com remate lateral azul'),
        img('estrutura-cobertura', 'Estrutura metálica no topo de uma moradia')
      ]
    },
    {
      id: 'reparacoes',
      name: 'Reparações e soldadura',
      form: 'reparacao',
      short: 'Reparação de portões, grades e outras peças em metal.',
      description: 'Reparações e trabalhos de soldadura em portões, gradeamentos, vedações e outras peças em metal.',
      features: ['Portões e grades', 'Soldadura', 'Peças em metal'],
      images: [
        img('portao-fabrico', 'Folha de portão em metal verde na oficina')
      ]
    },
    {
      id: 'por-medida',
      name: 'Trabalho por medida',
      form: 'medida',
      custom: true,
      short: 'Outra peça em metal? Diga-nos o que precisa.',
      description: 'Para trabalhos que não estão na lista: descreva a peça, o local e as medidas que souber e a NS responde com o orçamento.',
      features: ['Diga-nos o que precisa', 'Feito à medida', 'Orçamento sem compromisso'],
      images: [
        img('guarda-escada-cobertura', 'Trabalho em metal num terraço')
      ]
    }
  ];

  /* Fotografias que entram só na galeria */
  const GALLERY_EXTRA = [];

  const NS = 'Não sei';

  /* Perguntas da etapa 1, por tipo de serviço.
     type: 'chips' (uma opção) | 'multi' (várias) | 'text' | 'number' | 'date'
     label: pergunta exibida | msg: rótulo usado na mensagem do WhatsApp */
  const SERVICE_FIELDS = {
    portao: [
      { id: 'tipoPortao', type: 'chips', label: 'Tipo de portão', msg: 'Tipo de portão', options: ['De abrir', 'De correr', 'Porta pedonal', NS] },
      { id: 'servicoPortao', type: 'chips', label: 'O que precisa?', msg: 'Trabalho', options: ['Portão novo', 'Substituir portão antigo', NS] },
      { id: 'cor', type: 'text', label: 'Cor pretendida', msg: 'Cor', placeholder: 'Ex.: verde, preto, cinzento' }
    ],
    gradeamento: [
      { id: 'tipoGrade', type: 'multi', label: 'O que precisa?', msg: 'Tipo', options: ['Gradeamento de terraço ou varanda', 'Guarda de escada', 'Corrimão'] },
      { id: 'comprimento', type: 'text', label: 'Comprimento aproximado', msg: 'Comprimento', placeholder: 'Ex.: 8 metros' },
      { id: 'cor', type: 'text', label: 'Cor pretendida', msg: 'Cor', placeholder: 'Ex.: preto' }
    ],
    vedacao: [
      { id: 'tipoVedacao', type: 'chips', label: 'Tipo de vedação', msg: 'Tipo de vedação', options: ['Painel de rede', 'Gradeamento', NS] },
      { id: 'comprimento', type: 'text', label: 'Comprimento aproximado', msg: 'Comprimento', placeholder: 'Ex.: 30 metros' },
      { id: 'muro', type: 'chips', label: 'Já existe muro?', msg: 'Muro existente', options: ['Sim', 'Não', NS] }
    ],
    cobertura: [
      { id: 'tipoCobertura', type: 'chips', label: 'O que precisa?', msg: 'Tipo', options: ['Cobertura em chapa', 'Telhado', 'Estrutura metálica', 'Outro'] },
      { id: 'area', type: 'text', label: 'Medidas aproximadas', msg: 'Medidas', placeholder: 'Ex.: 5 × 4 metros' }
    ],
    reparacao: [
      { id: 'reparar', type: 'text', label: 'O que precisa de reparar?', msg: 'O que reparar', placeholder: 'Ex.: portão que não fecha, solda partida', required: true }
    ],
    medida: [
      { id: 'descricao', type: 'text', label: 'Que trabalho precisa?', msg: 'Trabalho pretendido', placeholder: 'Ex.: estrutura para um alpendre', required: true },
      { id: 'medidas', type: 'text', label: 'Medidas aproximadas', msg: 'Medidas', placeholder: 'Ex.: 3 × 2 metros' }
    ]
  };

  /* Perguntas da etapa 2 (local e prazo). "forms" limita a certos serviços. */
  const COMMON_FIELDS = [
    { id: 'local', type: 'text', label: 'Localidade da obra', msg: 'Localidade', placeholder: 'Ex.: Mem Martins, Sintra', required: true },
    { id: 'imovel', type: 'chips', label: 'Tipo de imóvel', msg: 'Imóvel', options: ['Moradia', 'Apartamento', 'Prédio / condomínio', 'Empresa / loja', 'Terreno'] },
    { id: 'medidasConhecidas', type: 'chips', label: 'Já tem as medidas?', msg: 'Medidas conhecidas', options: ['Sim, exatas', 'Aproximadas', NS] },
    { id: 'prazo', type: 'chips', label: 'Para quando?', msg: 'Para quando', options: ['O mais breve possível', 'Nos próximos meses', 'Ainda estou a planear'] }
  ];

  /* Textos do pedido e da mensagem */
  const QUOTE = {
    steps: ['Serviço', 'Local', 'Enviar'],
    serviceLabel: 'Serviço',
    selectPlaceholder: 'Selecione o serviço…',
    selectError: 'Escolha um serviço ou “Trabalho por medida”.',
    detailsTitle: 'Detalhes',
    intro: 'Gostaria de pedir um orçamento.',
    heading: '*PEDIDO DE ORÇAMENTO*',
    groupTitles: ['Detalhes:', 'Obra:'],
    obsTitle: 'Observações:',
    refLine: 'Fotografia: vou enviá-la logo a seguir, nesta conversa.',
    closing: 'Fico a aguardar o orçamento.'
  };

  const UI = {
    cardCta: 'Pedir orçamento',
    cardCtaCustom: 'Descrever o trabalho',
    detailsHeading: 'O que inclui',
    detailsCta: 'Pedir orçamento deste serviço',
    detailsNote: 'Orçamento gratuito e sem compromisso, pedido pelo WhatsApp.'
  };

  const api = { SERVICES, GALLERY_EXTRA, SERVICE_FIELDS, COMMON_FIELDS, QUOTE, UI };
  root.PM_CATALOG = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
