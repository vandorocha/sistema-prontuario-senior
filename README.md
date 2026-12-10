# Sistema de Prontuário Eletrônico & Gestão de Ronda para ILPIs

Plataforma web **mobile-first**, **white-label** e focada em conformidade sanitária (**ANVISA RDC nº 502/2021**), acessibilidade (**WCAG AA**) e proteção de dados (**LGPD**) para Instituições de Longa Permanência para Idosos (ILPIs), clínicas geriátricas e residenciais sênior.

---

## Problema Resolvido

Em muitas instituições de longa permanência, o acompanhamento diário de residentes ainda depende de pranchetas de papel ou planilhas desconexas — gerando falhas na passagem de plantão, dificuldade de auditoria em vistorias da Vigilância Sanitária e retrabalho manual para consolidar relatórios mensais e consumo de insumos (como fraldas geriátricas).

Este sistema digitaliza a **ronda clínica diária** com foco em agilidade no celular/tablet e rastreabilidade jurídica.

---

## Principais Funcionalidades

- **Arquitetura White-Label (`src/config/clinicConfig.ts`):** Personalização imediata de nome da instituição, CNPJ, responsável técnico, endereço, paleta de cores e diferenciais institucionais sem alterar a lógica de negócio.
- **Modo Demonstração Integrado (`LocalStorage`):** Avaliação completa em 1 clique com 6 residentes fictícios, histórico mensal, alternância entre perfis profissionais (Gestão / Técnico de Enfermagem) e botão de restauração de dados.
- **Ronda Diária Mobile-First & Acessível (WCAG AA):**
  - Painel com indicadores em tempo real (Total de Residentes, Pendentes Hoje, Registrados Hoje e Fraldas Utilizadas).
  - Formulário tátil de toque único (áreas de toque ≥ 44px) otimizado para uso com uma mão durante o plantão.
  - Fluxo contínuo **"Salvar e Ir para Próximo Pendente"**.
- **Imutabilidade e Rastreabilidade (ANVISA RDC 502/2021):**
  - Registros clínicos salvos não podem ser editados ou apagados.
  - Correções ou complementos são lançados via **Adendo / Retificação Auditável**, vinculados ao registro original com carimbo de data/hora e registro profissional (COREN).
- **Relatório Mensal Oficial para Impressão / PDF A4:**
  - Consolidado individual por residente e mês de referência.
  - Somatório automático de evoluções e consumo mensal de fraldas (desconsiderando adendos para evitar duplicidade).
  - Folha de estilo dedicada (`@media print`) com cabeçalho institucional, tabela cronológica e campos de assinatura.
- **Conformidade LGPD:** Separação estrita entre a vitrine institucional pública (`/`) e a área clínica autenticada (`/dashboard`), com suporte a Row Level Security (RLS) no Supabase.

---

## Stack Tecnológica

- **Frontend:** React 19, TypeScript, Vite 8
- **Estilização & UI:** Tailwind CSS v4, Lucide Icons
- **Backend / Banco de Dados (Opcional):** Supabase (PostgreSQL + Auth + RLS) com fallback automático para Modo Demonstração
- **Qualidade & Testes Automatizados:** Playwright (E2E + auditoria responsiva/WCAG), ESLint, TypeScript estrito

---

## Como Executar Localmente

### 1. Instalação
```bash
npm install