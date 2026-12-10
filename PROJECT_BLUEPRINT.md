# 📋 Blueprint Mestre: Sistema Web para Gestão e Prontuário Diário de Idosos (White-Label MVP)

> **Propósito deste documento:** Servir como fonte única de verdade (*Single Source of Truth*) durante todo o desenvolvimento deste projeto, garantindo foco no escopo, rigor técnico, excelência em UX/UI e alta capacidade de replicação comercial (*white-label*) para portfólio e plataformas de freelance (99Freelas, Workana, etc.).

---

## 1. Análise Estratégica & Potencial de Mercado

### 1.1. Relevância e Demanda Real
- **Cenário do Mercado:** O Brasil atravessa uma transição demográfica acelerada, com crescimento contínuo de **ILPIs (Instituições de Longa Permanência para Idosos)**, casas de repouso, residenciais sênior e clínicas geriátricas.
- **Dor Principal do Cliente:** Mais de 70% das casas de repouso de pequeno e médio porte ainda utilizam **livros-ata físicos, fichas de papel ou planilhas desconexas**. Isso gera:
  - Perda de histórico e dificuldade de passagem de plantão entre turnos.
  - Risco jurídico e autuações em vistorias da **Vigilância Sanitária (ANVISA — RDC nº 502/2021)**, que exige registros individuais atualizados, rastreabilidade de profissionais e controle de intercorrências.
  - Insegurança dos familiares ao contratar a instituição.
- **Potencial de Replicabilidade (Produto White-Label):**
  - Construído uma única vez com configurações desacopladas (`clinicConfig.ts`), este mesmo núcleo pode ser adaptado em menos de 1 hora para:
    1. **Casas de Repouso / ILPIs** (foco principal).
    2. **Clínicas de Reabilitação / Repouso Pós-Operatório**.
    3. **Berçários e Creches Infantis** (rotina diária de alimentação, sono, banho e troca de fraldas).
    4. **Creches e Hotéis Pet** (check-in, alimentação, passeios e intercorrências).

### 1.2. Valor para Portfólio de Freelancer
- Demonstra domínio muito além de "páginas estáticas": comprova capacidade de construir **aplicações Full-Stack reais**, com autenticação, controle de acesso, modelagem relacional, auditoria de logs, upload de arquivos e geração de documentos oficiais (PDF).
- Resolve um problema real de negócio com impacto social e regulatório claro — argumento decisivo em propostas comerciais.

---

## 2. Escopo Detalhado & Melhorias de Alto Impacto

### 2.1. Módulos do MVP (Core)
1. **Landing Page Institucional White-Label (`/`):**
   - Apresenta a identidade da casa de repouso (logotipo, nome, missão, infraestrutura, endereço e contatos) carregados dinamicamente da configuração.
   - Transmite confiança para familiares visitantes e possui botão discreto de **"Área da Equipe / Acesso Restrito"**.
2. **Autenticação & Controle de Perfil (`/login`):**
   - Login via e-mail e senha com proteção de rotas.
   - Perfis de acesso: `admin` (Gestor / Responsável Técnico) e `staff` (Enfermeiro / Cuidador).
   - **Rastreabilidade Obrigatória:** Toda ação de criação grava automaticamente `author_id`, `author_name`, `author_role` (ex.: `Enf. Carla Souza • COREN-SP 123456`) e `created_at` (timestamp do servidor).
3. **Gestão de Residentes (`/dashboard/idosos`):**
   - Cadastro completo: Foto de perfil, Nome completo, Data de nascimento (com cálculo automático de idade), Quarto/Leito, Grau de dependência (Grau I, II ou III — padrão ANVISA), Contato de emergência (Familiar responsável + WhatsApp) e Alergias / Cuidados críticos em destaque.
   - Listagem em cards visuais com filtro por status do dia (**"Pendente hoje"** vs. **"Registrado hoje"**) e busca por nome ou quarto.
4. **Fluxo Ágil de Registro Diário (`/dashboard/idosos/[id]/registrar`):**
   - Projetado para uso em pé, com uma mão, no celular/tablet durante a ronda:
     - **Estado Geral / Humor:** Seleção rápida em botões visuais (*Estável/Bem*, *Sonolento*, *Agitado*, *Apático*, *Queixa de dor*).
     - **Alimentação:** *Aceitou bem*, *Aceitou parcialmente*, *Recusou*.
     - **Hidratação:** *Adequada*, *Baixa*, *Necessita estímulo*.
     - **Higiene / Banho:** *Realizado (aspersão)*, *Banho no leito*, *Higiene íntima*.
     - **Controle de Fraldas (Incluso no MVP):** Contador tátil `- [ 0 ] +` para registrar a quantidade exata utilizada no turno/dia.
     - **Intercorrências e Observações Livres:** Campo de texto claro para ocorrências clínicas, visitas familiares ou observações da equipe.
   - **Botão de Produtividade Máxima:** `"Salvar e Ir para o Próximo Idoso Pendente"` (elimina 4 cliques por paciente na ronda diária).
5. **Auditoria, Histórico Mensal & Exportação PDF (`/dashboard/historico`):**
   - Filtro por Residente e Mês/Ano.
   - **Imutabilidade para Fiscalização:** Registros salvos não podem ser apagados nem editados silenciosamente. Caso haja erro de preenchimento, o sistema permite adicionar um **"Adendo / Retificação"** vinculado ao registro original, preservando o histórico íntegro.
   - **Relatório Oficial PDF (Vigilância Sanitária):** Layout A4 limpo com cabeçalho institucional (Logo, CNPJ, Endereço, Responsável Técnico), dados do residente, tabela cronológica completa, somatório mensal de fraldas, identificação do profissional em cada linha e campo de assinatura ao final.

### 2.2. O que Fica Explicitamente Fora do Escopo (Anti-Scope Creep)
- Controle de estoque de farmácia e prescrição médica com horários de medicamentos (previsto para Fase 2).
- Faturamento financeiro / emissão de boletos para familiares.
- Aplicativo nativo publicado em lojas (o sistema será um **PWA responsivo**, instalável na tela inicial do celular sem custo de publicação).

---

## 3. Diretrizes de UX/UI (Design System & Usabilidade Clínica)

- **Filosofia Visual ("Clinical Calm & High Legibility"):**
  - Ambientes de saúde exigem baixo cansaço visual, altíssimo contraste e zero poluição.
  - **Paleta Sugerida:** Fundo claro neutro (`#F8FAFC` / Slate 50), cartões brancos com bordas sutis (`#E2E8F0`), cor primária institucional configurável (padrão Verde-Petróleo / Teal profundo `#0F766E` para transmitir saúde e serenidade), semáforos semânticos claros (Verde Esmeralda para *Concluído*, Âmbar para *Pendente*, Vermelho Suave apenas para *Alertas de Alergia / Intercorrência*).
- **Ergonomia Mobile-First (Uso na Ronda):**
  - Áreas de toque (*touch targets*) com altura mínima de `48px` (`h-12`) em todos os botões de seleção rápida.
  - Tipografia legível (`Plus Jakarta Sans` ou `Inter`) com tamanho base `16px` para evitar zoom automático indesejado em dispositivos iOS/Android.
  - Feedback visual imediato (*Toast notifications*) após cada salvamento.
- **Modo Demonstração Interativo (Para Portfólio):**
  - O sistema deve detectar se as variáveis do Supabase estão presentes. Caso não estejam (ou ao clicar em *"Entrar em Modo Demonstração"* na tela de login), carrega um estado completo em memória/localStorage com **6 idosos fictícios realistas, histórico do mês inteiro e geração real de PDF**, permitindo que qualquer cliente no 99Freelas teste todas as telas sem precisar criar conta.

---

## 4. Arquitetura Técnica, Stack & Hospedagem

### 4.1. Stack Tecnológica Recomendada
| Camada | Tecnologia | Justificativa Técnica e Comercial |
| :--- | :--- | :--- |
| **Framework Front-end** | **Next.js 15 (App Router) + TypeScript** (ou React + Vite) | Roteamento moderno, tipagem estrita, excelente performance e facilidade de manutenção. |
| **Estilização & UI** | **Tailwind CSS v4 + Lucide Icons** | Desenvolvimento rápido, design tokens centralizados e iconografia limpa. |
| **Back-end & Banco (BaaS)** | **Supabase (PostgreSQL + Auth + Storage)** | Banco relacional robusto, autenticação segura pronta, upload de fotos dos idosos e *Row Level Security (RLS)*. |
| **Geração de PDF** | **CSS `@media print` dedicado + componente de relatório A4** | Zero dependência pesada no servidor, renderização fiel no navegador e compatibilidade total com mobile e desktop. |
| **Hospedagem & CI/CD** | **Vercel ou Cloudflare Pages** | Deploy automático via GitHub, SSL gratuito e CDN global. |

### 4.2. Estimativa de Custo Mensal de Nuvem (Para Informar na Proposta)
- **Fase MVP / Casa de Repouso até 50 residentes:** **R$ 0,00 / mês** utilizando os planos gratuitos permanentes da Vercel/Cloudflare (hospedagem) + Supabase Free Tier (500 MB de banco de dados + 1 GB de armazenamento de fotos, suficiente para milhares de registros diários).
- **Fase Escala (acima de 50 residentes ou múltiplas unidades):** ~US$ 25/mês (~R$ 140/mês) no plano Pro do Supabase com backups diários automáticos.

### 4.3. Modelagem Relacional do Banco de Dados (SQL / Supabase)

```sql
-- 1. Configurações White-Label da Instituição
CREATE TABLE clinic_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_name TEXT NOT NULL,
  legal_name TEXT,
  cnpj TEXT,
  address TEXT,
  phone TEXT,
  whatsapp TEXT,
  technical_manager TEXT, -- Ex: Enf. Responsável + COREN
  logo_url TEXT,
  primary_color TEXT DEFAULT '#0F766E',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Perfis da Equipe (vinculado ao auth.users do Supabase)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
  professional_registry TEXT, -- Ex: COREN-SP 000.000
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Cadastro de Residentes (Idosos)
CREATE TABLE residents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  room_bed TEXT NOT NULL, -- Ex: Quarto 04 - Leito B
  dependency_level TEXT CHECK (dependency_level IN ('Grau I', 'Grau II', 'Grau III')),
  photo_url TEXT,
  emergency_contact_name TEXT NOT NULL,
  emergency_contact_phone TEXT NOT NULL,
  medical_alerts TEXT, -- Alergias, restrição alimentar, risco de queda
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Prontuário / Registro Diário (Imutável para Auditoria)
CREATE TABLE daily_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id UUID NOT NULL REFERENCES residents(id) ON DELETE RESTRICT,
  author_id UUID NOT NULL REFERENCES profiles(id),
  record_date DATE NOT NULL DEFAULT CURRENT_DATE,
  general_state TEXT NOT NULL,
  feeding_status TEXT NOT NULL,
  hydration_status TEXT NOT NULL,
  hygiene_status TEXT NOT NULL,
  diapers_used INTEGER NOT NULL DEFAULT 0 CHECK (diapers_used >= 0),
  intercurrences TEXT,
  is_amendment BOOLEAN DEFAULT FALSE,
  parent_record_id UUID REFERENCES daily_records(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 5. Premissas Obrigatórias de Desenvolvimento

1. **Arquitetura White-Label Primeiro:** Nenhuma informação específica de uma única casa de repouso deve ficar *hardcoded* nas páginas. Tudo deve partir de `src/config/clinicConfig.ts` (com fallback para o banco `clinic_settings`).
2. **Modo Demonstração Sem Fricção:** O projeto deve rodar 100% funcional localmente ou na URL do portfólio **mesmo sem chaves do Supabase configuradas**, utilizando um repositório de dados *mock* persistido em `localStorage` com botão de "Resetar Dados Demo".
3. **Mobile-First Real:** Toda tela interna deve ser validada primeiro em largura `375px` (celular) e depois em `1280px` (desktop).
4. **Conformidade LGPD & Ética:** Dados de residentes só são acessíveis após autenticação (`RLS` ativo no Supabase). A Landing Page pública nunca expõe nomes, fotos ou dados clínicos dos idosos.
5. **Código Limpo e Tipado:** TypeScript estrito, componentes pequenos e reutilizáveis, sem bibliotecas pesadas desnecessárias.

---

## 6. Critérios de Aceite (Checklist de Qualidade do MVP)

O projeto só será considerado concluído quando atender a todos os critérios abaixo:

- [ ] **CA-01 (Landing Page):** Exibe logo, nome, diferenciais e contatos da casa de repouso via configuração centralizada, com botão funcional para o login.
- [ ] **CA-02 (Autenticação & Demo):** Permite login com credenciais reais (Supabase) e oferece acesso rápido em 1 clique ao *Modo Demonstração* para avaliação de clientes.
- [ ] **CA-03 (Rastreabilidade):** Todo registro diário exibe visivelmente quem registrou, o registro profissional (COREN/cargo) e a data/hora exata.
- [ ] **CA-04 (Fluxo Ágil):** A equipe consegue abrir um residente pendente, preencher os indicadores de rotina + quantidade de fraldas + intercorrências e clicar em *"Salvar e Próximo"* em menos de 30 segundos no celular.
- [ ] **CA-05 (Auditoria):** Não existe botão de excluir registros clínicos; retificações são registradas como adendos vinculados.
- [ ] **CA-06 (Exportação PDF):** Ao selecionar um idoso e um mês, o sistema gera um relatório limpo em formato A4 pronto para impressão/PDF com cabeçalho da clínica, histórico cronológico, total de fraldas no mês e campo para assinatura.
- [ ] **CA-07 (Responsividade & Performance):** Zero quebra de layout entre `360px` e `1440px`, com pontuação acima de 90 no Lighthouse.

---

## 7. Prompts Prontos para a Próxima Conversa

### 🚀 Prompt 1: Início do Desenvolvimento (Anexe este arquivo `.md` na nova conversa)
```text
Leia atentamente o arquivo PROJECT_BLUEPRINT.md anexado. Ele contém todo o escopo, arquitetura, modelagem de dados, diretrizes de UX/UI e critérios de aceite do Sistema Web White-Label para Gestão e Prontuário Diário de Idosos (MVP).

Vamos construir esse projeto passo a passo com qualidade de produção, seguindo rigorosamente todas as premissas do documento.

Para começar (Etapa 1):
1. Defina a estrutura de pastas limpa do projeto (React + Vite + TypeScript + Tailwind CSS + Lucide Icons, preparado para integração com Supabase e com Modo Demonstração completo em localStorage).
2. Crie o arquivo de configuração white-label (`src/config/clinicConfig.ts`) e os tipos TypeScript completos (`src/types/index.ts`).
3. Crie a camada de dados (`src/services/dataService.ts`) com dados mockados realistas (6 idosos, registros do mês atual, intercorrências e controle de fraldas) para que o sistema funcione perfeitamente desde o primeiro minuto.

Vamos iniciar pela Etapa 1!
```

### 🎨 Prompt 2: Telas Principais e Fluxo Ágil (Para usar após concluir a Etapa 1)
```text
Agora vamos para a Etapa 2 seguindo o PROJECT_BLUEPRINT.md:
1. Construa a Landing Page Institucional White-Label (`/`) acolhedora e profissional, usando os dados de `clinicConfig.ts`, com botão de acesso para a equipe.
2. Construa a tela de Login (`/login`) com opção de autenticação e botão destacado "Entrar em Modo Demonstração (Equipe de Enfermagem / Gestor)".
3. Construa o Painel Principal de Residentes (`/dashboard`) com:
   - Cards resumo do dia (Total de Residentes, Registrados Hoje, Pendentes Hoje, Fraldas Utilizadas Hoje).
   - Listagem dos idosos com foto, quarto/leito, alertas médicos em destaque, filtro ("Todos", "Pendentes", "Concluídos") e busca rápida.
   - Modal/formulário para cadastrar novo residente.
```

### 📄 Prompt 3: Prontuário Diário, Fluxo "Salvar e Próximo" e Relatório PDF (Etapa 3)
```text
Agora vamos para a Etapa 3 seguindo o PROJECT_BLUEPRINT.md:
1. Construa a tela de Registro Diário do Idoso (`/dashboard/registrar/:id`) otimizada para celular (botões grandes de toque único para Estado Geral, Alimentação, Hidratação, Higiene/Banho, contador `- / +` de Fraldas e campo de Intercorrências), incluindo o botão "Salvar e Ir para o Próximo Pendente" e suporte a Adendo/Retificação sem apagar registros antigos.
2. Construa a tela de Histórico Mensal e Exportação PDF (`/dashboard/historico`) com filtro por residente e mês, somatório automático de fraldas e layout oficial A4 (`@media print`) pronto para vistorias da Vigilância Sanitária, com cabeçalho da instituição, tabela cronológica, identificação do profissional e espaço para assinatura.
```

### 📦 Prompt 4: Finalização, Deploy e Portfólio (Etapa 4)
```text
Com todas as telas funcionais e validadas contra os Critérios de Aceite (CA-01 a CA-07) do PROJECT_BLUEPRINT.md:
1. Forneça o script SQL completo e comentado para criar as tabelas e políticas RLS no Supabase quando for conectar um cliente real.
2. Gere o README.md completo de portfólio (com visão de negócio, conformidade ANVISA/LGPD, arquitetura white-label e guia de execução).
3. Escreva o Título (até 50 caracteres), Descrição (até 400 caracteres) e uma proposta comercial persuasiva para enviar na demanda de Casa de Repouso do 99Freelas.
```