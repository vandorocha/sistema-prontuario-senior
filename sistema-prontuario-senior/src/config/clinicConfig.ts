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