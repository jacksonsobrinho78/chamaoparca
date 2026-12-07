// Dados de EXEMPLO do protótipo. Nomes e telefones são inventados.
// Cada profissional tem "cidade": é isso que permite abrir outras cidades depois.

const CIDADES = [
  { id: "laguna-sc", nome: "Laguna/SC", ativa: true },
  { id: "tubarao-sc", nome: "Tubarão/SC", ativa: false },
  { id: "imbituba-sc", nome: "Imbituba/SC", ativa: false },
];

const BAIRROS = {
  "laguna-sc": [
    "Centro", "Magalhães", "Mar Grosso", "Portinho", "Navegantes",
    "Campo de Fora", "Cabeçudas", "Ponta da Barra", "Bananal",
    "Progresso", "Mato Alto", "Esperança",
  ],
};

const CATEGORIAS = [
  { id: "encanador", termos: "encanamento vazamento cano caixa dagua agua hidraulica desentupir esgoto torneira", nome: "Encanador", icone: "🚰" },
  { id: "eletricista", termos: "eletrica luz tomada chuveiro disjuntor fiacao energia", nome: "Eletricista", icone: "💡" },
  { id: "diarista", termos: "faxina limpeza limpar faxineira domestica passadeira casa", nome: "Diarista", icone: "🧹" },
  { id: "pedreiro", termos: "obra reforma reboco piso muro construcao", nome: "Pedreiro", icone: "🧱" },
  { id: "pintor", termos: "pintura parede tinta textura", nome: "Pintor", icone: "🎨" },
  { id: "chaveiro", termos: "chave fechadura porta trancado trancada trancou tranquei perdi", nome: "Chaveiro", icone: "🔑" },
  { id: "ar-condicionado", termos: "ar split climatizacao refrigeracao", nome: "Ar-condicionado", icone: "❄️" },
  { id: "jardineiro", termos: "jardim grama poda terreno roçada", nome: "Jardineiro", icone: "🌿" },
  { id: "montador", termos: "moveis montagem guarda-roupa prateleira", nome: "Montador de móveis", icone: "🪛" },
  { id: "frete", termos: "mudanca carreto transporte caminhao", nome: "Frete e mudança", icone: "🚚" },
  { id: "manicure", termos: "unha pedicure", nome: "Manicure", icone: "💅" },
  { id: "tecnico-celular", termos: "celular tela bateria smartphone", nome: "Conserto de celular", icone: "📱" },
];

const PROFISSIONAIS = [
  { id: "p1", nome: "Seu Valdir", categoria: "encanador", cidade: "laguna-sc",
    bairros: ["Centro", "Magalhães", "Portinho"], whatsapp: "5548900000001",
    horario: "Seg a sáb, 7h às 18h", desde: 2009, verificado: true, destaque: true,
    descricao: "Vazamento, caixa d'água, desentupimento e troca de registro. Atendo urgência no mesmo dia.",
    indicacoes: [
      { autor: "Marina, Centro", nota: 5, texto: "Veio em 1 hora e resolveu o vazamento. Preço justo." },
      { autor: "Paulo, Magalhães", nota: 5, texto: "Indico! Limpou a caixa d'água e deixou tudo arrumado." },
      { autor: "Ana, Portinho", nota: 4, texto: "Bom serviço, só demorou um pouco pra responder." },
    ] },
  { id: "p2", nome: "Rafa Hidráulica", categoria: "encanador", cidade: "laguna-sc",
    bairros: ["Mar Grosso", "Navegantes", "Cabeçudas"], whatsapp: "5548900000002",
    horario: "Todos os dias, 8h às 20h", desde: 2018, verificado: false, destaque: false,
    descricao: "Instalação de aquecedor, torneira, chuveiro e conserto de descarga.",
    indicacoes: [
      { autor: "Júlio, Mar Grosso", nota: 5, texto: "Instalou o aquecedor rapidinho." },
    ] },
  { id: "p3", nome: "Cláudio Eletricista", categoria: "eletricista", cidade: "laguna-sc",
    bairros: ["Centro", "Progresso", "Bananal", "Esperança"], whatsapp: "5548900000003",
    horario: "Seg a sex, 8h às 18h", desde: 2005, verificado: true, destaque: true,
    descricao: "Quadro de luz, tomadas, chuveiro, padrão Celesc e instalação de ventilador.",
    indicacoes: [
      { autor: "Fernanda, Progresso", nota: 5, texto: "Trocou todo o quadro da casa. Super caprichoso." },
      { autor: "Lucas, Centro", nota: 5, texto: "Explicou tudo e cobrou o combinado." },
    ] },
  { id: "p4", nome: "Thiago Volts", categoria: "eletricista", cidade: "laguna-sc",
    bairros: ["Mar Grosso", "Magalhães"], whatsapp: "5548900000004",
    horario: "Seg a sáb, 8h às 19h", desde: 2020, verificado: false, destaque: false,
    descricao: "Pequenos reparos elétricos, iluminação de LED e câmeras de segurança.",
    indicacoes: [] },
  { id: "p5", nome: "Dona Lurdes", categoria: "diarista", cidade: "laguna-sc",
    bairros: ["Centro", "Portinho", "Magalhães"], whatsapp: "5548900000005",
    horario: "Seg a sex, 7h às 16h", desde: 2012, verificado: true, destaque: false,
    descricao: "Faxina completa, passar roupa e limpeza pós-obra. Levo meus produtos se precisar.",
    indicacoes: [
      { autor: "Carla, Portinho", nota: 5, texto: "De total confiança, trabalha comigo há 3 anos." },
      { autor: "Rogério, Centro", nota: 5, texto: "Casa ficou brilhando depois da reforma." },
    ] },
  { id: "p6", nome: "Jéssica Limpeza", categoria: "diarista", cidade: "laguna-sc",
    bairros: ["Mar Grosso", "Cabeçudas", "Navegantes"], whatsapp: "5548900000006",
    horario: "Seg a sáb, 8h às 17h", desde: 2019, verificado: false, destaque: true,
    descricao: "Limpeza de casa de temporada e apartamentos de aluguel. Faço check-in e check-out.",
    indicacoes: [
      { autor: "Bruno, Mar Grosso", nota: 5, texto: "Cuida dos meus apês de temporada, nota 10." },
    ] },
  { id: "p7", nome: "Mestre Zeca", categoria: "pedreiro", cidade: "laguna-sc",
    bairros: ["Campo de Fora", "Ponta da Barra", "Mato Alto"], whatsapp: "5548900000007",
    horario: "Seg a sáb, 7h às 17h", desde: 1998, verificado: true, destaque: false,
    descricao: "Reforma, reboco, piso, muro e pequenas obras. Faço orçamento sem compromisso.",
    indicacoes: [
      { autor: "Sandra, Campo de Fora", nota: 4, texto: "Fez meu muro, ficou ótimo. Atrasou 2 dias por causa da chuva." },
    ] },
  { id: "p8", nome: "Pinturas Kadu", categoria: "pintor", cidade: "laguna-sc",
    bairros: ["Centro", "Mar Grosso", "Magalhães", "Progresso"], whatsapp: "5548900000008",
    horario: "Seg a sex, 8h às 17h", desde: 2014, verificado: true, destaque: true,
    descricao: "Pintura interna e externa, textura, grafiato e impermeabilização.",
    indicacoes: [
      { autor: "Eduardo, Magalhães", nota: 5, texto: "Pintou a casa toda em 4 dias, limpinho." },
      { autor: "Bia, Centro", nota: 5, texto: "Caprichoso e pontual." },
    ] },
  { id: "p9", nome: "Chaveiro 24h do Beto", categoria: "chaveiro", cidade: "laguna-sc",
    bairros: ["Centro", "Magalhães", "Mar Grosso", "Portinho", "Navegantes"], whatsapp: "5548900000009",
    horario: "24 horas", desde: 2010, verificado: true, destaque: false,
    descricao: "Abertura de porta e carro, cópia de chave e troca de fechadura. Atendo de madrugada.",
    indicacoes: [
      { autor: "Renata, Navegantes", nota: 5, texto: "Me salvou às 2 da manhã!" },
    ] },
  { id: "p10", nome: "Frio Sul Climatização", categoria: "ar-condicionado", cidade: "laguna-sc",
    bairros: ["Mar Grosso", "Centro", "Cabeçudas"], whatsapp: "5548900000010",
    horario: "Seg a sáb, 8h às 18h", desde: 2016, verificado: false, destaque: false,
    descricao: "Instalação, limpeza e recarga de gás de ar-condicionado split.",
    indicacoes: [
      { autor: "Marcos, Mar Grosso", nota: 4, texto: "Limpeza bem feita, preço ok." },
    ] },
  { id: "p11", nome: "Jardins do Leo", categoria: "jardineiro", cidade: "laguna-sc",
    bairros: ["Cabeçudas", "Mar Grosso", "Ponta da Barra"], whatsapp: "5548900000011",
    horario: "Ter a sáb, 7h às 16h", desde: 2017, verificado: false, destaque: false,
    descricao: "Corte de grama, poda, limpeza de terreno e manutenção mensal.",
    indicacoes: [] },
  { id: "p12", nome: "Monta Fácil", categoria: "montador", cidade: "laguna-sc",
    bairros: ["Centro", "Progresso", "Bananal", "Magalhães"], whatsapp: "5548900000012",
    horario: "Seg a sáb, 8h às 20h", desde: 2021, verificado: true, destaque: false,
    descricao: "Montagem e desmontagem de móveis, instalação de prateleira, cortina e TV na parede.",
    indicacoes: [
      { autor: "Aline, Bananal", nota: 5, texto: "Montou o guarda-roupa em 2 horas." },
    ] },
  { id: "p13", nome: "Fretes do Gaúcho", categoria: "frete", cidade: "laguna-sc",
    bairros: ["Centro", "Magalhães", "Mar Grosso", "Campo de Fora", "Esperança"], whatsapp: "5548900000013",
    horario: "Todos os dias", desde: 2011, verificado: true, destaque: true,
    descricao: "Frete, mudança e carreto com caminhonete baú. Também faço viagem para Tubarão e Floripa.",
    indicacoes: [
      { autor: "Diego, Esperança", nota: 5, texto: "Mudança rápida e nada quebrou." },
    ] },
  { id: "p14", nome: "Nai Nails", categoria: "manicure", cidade: "laguna-sc",
    bairros: ["Centro", "Magalhães"], whatsapp: "5548900000014",
    horario: "Ter a sáb, 9h às 19h", desde: 2019, verificado: false, destaque: false,
    descricao: "Manicure e pedicure, alongamento em gel. Atendo em casa.",
    indicacoes: [
      { autor: "Patrícia, Magalhães", nota: 5, texto: "Unha durou 3 semanas!" },
    ] },
  { id: "p15", nome: "CelFix Laguna", categoria: "tecnico-celular", cidade: "laguna-sc",
    bairros: ["Centro"], whatsapp: "5548900000015",
    horario: "Seg a sáb, 9h às 18h", desde: 2015, verificado: true, destaque: false,
    descricao: "Troca de tela, bateria e conector. Orçamento na hora.",
    indicacoes: [
      { autor: "Gabriel, Centro", nota: 4, texto: "Trocou a tela no mesmo dia." },
    ] },
];
