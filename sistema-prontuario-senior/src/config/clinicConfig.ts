import type { ClinicConfig } from '../types';

export const defaultClinicConfig: ClinicConfig = {
  clinicName: 'Residencial Sênior Jardim das Oliveiras',
  tagline: 'Cuidado humanizado, segurança clínica 24h e transparência para toda a família.',
  legalName: 'Jardim das Oliveiras Residencial Geriátrico Ltda.',
  cnpj: '34.892.105/0001-48',
  address: 'Rua das Acácias, 480 — Jardim Botânico',
  cityState: 'Ribeirão Preto - SP',
  phone: '(16) 3624-8890',
  whatsapp: '5516991234567',
  email: 'contato@residencialoliveiras.com.br',
  technicalManager: 'Enf.ª Carla Mendes • COREN-SP 412.890',
  primaryColor: '#0F766E',
  secondaryColor: '#0D9488',
  logoUrl: undefined,
  differentials: [
    {
      title: 'Enfermagem 24 Horas',
      description: 'Equipe multidisciplinar presente em todos os turnos com monitoramento contínuo de sinais vitais.',
      icon: 'HeartPulse',
    },
    {
      title: 'Prontuário Digital Auditável',
      description: 'Registro diário rigoroso de alimentação, hidratação e bem-estar conforme normas da ANVISA.',
      icon: 'ClipboardCheck',
    },
    {
      title: 'Nutrição Individualizada',
      description: 'Cardápios elaborados por nutricionista geriátrica respeitando restrições e preferências.',
      icon: 'Utensils',
    },
    {
      title: 'Ambiente Seguro e Acessível',
      description: 'Arquitetura 100% adaptada sem degraus, barras de apoio e áreas verdes arborizadas.',
      icon: 'ShieldCheck',
    },
  ],
  infrastructure: [
    'Suítes individuais e duplas climatizadas com chamada de emergência no leito',
    'Jardim sensorial e solário para banho de sol diário',
    'Sala de fisioterapia, terapia ocupacional e atividades cognitivas',
    'Sistema de monitoramento por câmeras nas áreas comuns',
    'Visitas familiares flexíveis e boletim diário de acompanhamento',
  ],
  // Fotos em /public/images (Unsplash License — ver public/images/CREDITOS.md).
  // Para personalizar por cliente, substitua os arquivos mantendo os nomes ou altere os caminhos.
  landing: {
    heroImage: {
      src: '/images/hero-cuidado.jpg',
      alt: 'Cuidadora segurando as mãos de uma residente sorridente na sala de convivência',
    },
    highlights: [
      { value: '24h', label: 'Enfermagem presente em todos os turnos' },
      { value: '100%', label: 'Ambientes adaptados e sem degraus' },
      { value: 'Diário', label: 'Boletim de acompanhamento para a família' },
      { value: 'RDC 502', label: 'Conformidade com as normas da ANVISA' },
    ],
    gallery: [
      {
        src: '/images/oficina-atividades.jpg',
        alt: 'Residentes participando de oficina de tricô com uma cuidadora',
        title: 'Oficinas e atividades',
        description: 'Tricô, artes e jogos que estimulam a coordenação e a convivência.',
      },
      {
        src: '/images/terapia-ocupacional.jpg',
        alt: 'Terapeuta orientando residentes em atividade de pintura',
        title: 'Terapia ocupacional',
        description: 'Estímulo cognitivo diário com acompanhamento profissional.',
      },
      {
        src: '/images/convivencia.jpg',
        alt: 'Residentes de mãos dadas em momento de dança e descontração',
        title: 'Convivência e alegria',
        description: 'Música, celebrações e vínculos que fazem do residencial um lar.',
      },
    ],
    visitSteps: [
      {
        title: 'Agende pelo WhatsApp',
        description: 'Escolha o melhor dia e horário. Respondemos rapidamente, inclusive aos fins de semana.',
      },
      {
        title: 'Conheça o espaço',
        description: 'Visite suítes, jardim e áreas de convivência acompanhado da nossa equipe.',
      },
      {
        title: 'Avaliação de acolhimento',
        description: 'Nossa enfermagem avalia as necessidades do seu familiar e monta um plano individual.',
      },
    ],
    ctaImage: {
      src: '/images/cta-maos.jpg',
      alt: '',
    },
  },
};

export const RECORD_OPTIONS = {
  generalState: [
    { label: 'Estável / Bem', tone: 'positive' },
    { label: 'Sonolento', tone: 'neutral' },
    { label: 'Agitado', tone: 'warning' },
    { label: 'Apático', tone: 'warning' },
    { label: 'Queixa de dor', tone: 'danger' },
  ] as const,
  feedingStatus: [
    { label: 'Aceitou bem', tone: 'positive' },
    { label: 'Aceitou parcialmente', tone: 'warning' },
    { label: 'Recusou', tone: 'danger' },
  ] as const,
  hydrationStatus: [
    { label: 'Adequada', tone: 'positive' },
    { label: 'Baixa', tone: 'warning' },
    { label: 'Necessita estímulo', tone: 'warning' },
  ] as const,
  hygieneStatus: [
    { label: 'Realizado (aspersão)', tone: 'positive' },
    { label: 'Banho no leito', tone: 'neutral' },
    { label: 'Higiene íntima', tone: 'neutral' },
  ] as const,
};