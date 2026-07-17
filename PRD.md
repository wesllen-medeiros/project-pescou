# PRD — Pescou

## 1. Visão geral

O **Pescou** é um sistema **multi-tenant SaaS**, dividido em **módulos de negócio desacoplados** (Comercial, Marketing, e futuros), inspirado no funcionamento do **TraceLeads** (projeto anterior do time). Usa as **APIs da Meta** e o máximo de outras redes sociais possível para identificar, capturar e entender empresas e leads ideais para cada empresa-cliente (tenant) cadastrada na plataforma, organizada por ramo de atuação.

> Nome de trabalho do repositório/diretório local: `projetoLeads` — o nome oficial do produto é **Pescou**.

Com apoio de **IA**, o módulo Comercial cobre todo o ciclo de vida do lead: **prospecção → captação/extração → qualificação → funil de vendas → follow-up → analytics**, sempre com o time comercial no controle das decisões finais de contato. O módulo Marketing usa a mesma capacidade de extração multi-rede para gerar inteligência de posicionamento e conteúdo.

### Problema

Hoje a prospecção e a análise de marketing dependem de trabalho manual: encontrar leads relevantes por ramo, extrair dados de contato em redes sociais/sites, avaliar quais leads têm mais chance de conversão, e entender o que está funcionando no marketing digital das empresas (posicionamento, conteúdo, frequência de postagem). Isso é lento, inconsistente e difícil de escalar por empresa/ramo.

### Proposta de valor

- Prospecção assistida por IA, usando o cadastro de empresas-clientes por ramo como ponto de partida.
- Captação de leads via Meta (Lead Ads + extração de dados públicos de páginas/perfis).
- **Extração multi-rede** (o máximo de redes sociais possível) de dados de contato — para o Comercial — e de conteúdo/posicionamento — para o Marketing.
- Qualificação automática por probabilidade de conversão, com humano no controle.
- Funil de vendas visual e follow-up assistido por IA.
- Analytics completo de todo o funil, da prospecção ao fechamento.
- Inteligência de marketing: o que as empresas estão postando, o que performa melhor, posicionamento e frequência — tanto do próprio tenant quanto dos leads/empresas prospectadas.
- Arquitetura modular: cada área de negócio (Comercial, Marketing, ...) é um backend independente, todos acessados por um único frontend.

## 2. Objetivos e métricas de sucesso

| Objetivo | Métrica |
|---|---|
| Aumentar volume de leads qualificados | Nº de leads/mês classificados como "alta chance de conversão" |
| Reduzir tempo de prospecção manual | Tempo médio entre cadastro da empresa e primeiro lead qualificado sugerido |
| Melhorar taxa de conversão | % de leads "alta chance" que fecham, vs. leads não classificados |
| Evitar leads parados no funil | Tempo médio por estágio do funil; nº de leads sem follow-up há mais de X dias |
| Dar visibilidade ao time | Adoção do dashboard de analytics (uso semanal pelo time comercial) |

## 3. Usuários e personas

O sistema é **multi-tenant SaaS**: cada empresa cadastrada é uma **tenant/cliente** com seus próprios usuários e dados isolados dos demais tenants, acessando um único frontend com os módulos aos quais tem direito (Comercial no MVP; Marketing conforme evolução).

- **Time comercial (por tenant)**: consome os leads sugeridos e qualificados pela IA, aprova ações de contato, avança leads no funil, executa follow-ups — vê apenas os dados do próprio tenant.
- **Gestor comercial (por tenant)**: acompanha analytics do funil, performance por vendedor, ROI da prospecção — dados restritos ao próprio tenant.
- **Time/gestor de marketing (por tenant)**: consome os dados de posicionamento e conteúdo gerados pelo módulo Marketing (quando disponível) — dados restritos ao próprio tenant.
- **Admin da plataforma (operador)**: papel de nível superior (nossa equipe), gerencia o cadastro/onboarding de novos tenants (empresas-clientes), monitora saúde do sistema e integrações — acesso cross-tenant restrito a essa função.
- **Admin do tenant**: gerencia usuários e permissões dentro do próprio tenant (convida vendedores/marketing, define ramo, etc.).

## 4. Escopo do MVP

### 4.1 Módulo Comercial (funcionalidade completa)

Cobre o ciclo de vida completo do lead:

#### 4.1.1 Cadastro de empresas-clientes (tenants)
Não existe uma base consolidada hoje — o cadastro de empresas-clientes por ramo de atuação é construído do zero dentro do próprio Pescou, via onboarding (CRUD de tenant: dados da empresa, ramo, usuários do time comercial).

Como parte do onboarding, cada tenant conecta sua própria conta de anúncios/Business Manager da Meta via **OAuth** (necessário para os Lead Ads funcionarem em nome daquela empresa). Ver seção 6.6.

#### 4.1.2 Prospecção
Agente de IA sugere leads ideais para cada empresa/ramo, cruzando os dados do tenant (ramo, perfil) com dados obtidos via Meta API e demais redes.

#### 4.1.3 Captação / Extração
- **Inbound**: Meta Lead Ads — leads que preenchem formulários em anúncios no Facebook/Instagram do próprio tenant (via conexão OAuth da seção 4.1.1).
- **Outbound**: extração de dados públicos de páginas e perfis de empresas, maximizando os dados de contato coletados (nome, cargo, telefone, e-mail, redes, etc., quando publicamente disponíveis), usando a capacidade de **extração multi-rede** (seção 4.3) compartilhada com o Marketing.

A base de leads **não é importada de lugar nenhum** — é 100% gerada dinamicamente pelo sistema através da prospecção, captação e enriquecimento contínuo.

#### 4.1.4 Qualificação
Agente de IA classifica/pontua cada lead por probabilidade de conversão (score). Nenhum contato automático é feito sem aprovação humana.

#### 4.1.5 Funil de vendas
Pipeline visual com estágios configuráveis, por exemplo:
`Novo → Qualificado → Em contato → Proposta → Fechado (ganho/perdido)`
O lead se move entre estágios manualmente pelo time comercial, com sugestões da IA sobre o próximo passo.

#### 4.1.6 Follow-up
No MVP, o follow-up é **manual e in-app**: lembretes e sequências sugeridos por IA (ex: "lead sem contato há 3 dias"), registrados como tarefas no painel; o contato em si (WhatsApp, e-mail, telefone) é feito pelo vendedor fora do sistema. Não há disparo automatizado de mensagens no MVP.

Módulos dedicados de **WhatsApp** e **E-mail** para follow-up em escala (disparo em quantidade para os leads de cada tenant) ficam para fases futuras — ver seção 5 e roadmap (seção 10).

#### 4.1.7 Analytics
Dashboard com métricas de todo o ciclo:
- Conversão por estágio do funil.
- Tempo médio por etapa.
- Origem dos leads (inbound x outbound).
- Volume de prospecção x qualificação x fechamento.
- Performance por vendedor/equipe.
- Leads parados sem follow-up.

### 4.2 Módulo Marketing (apenas estrutura no MVP)

No MVP, criamos somente o **esqueleto do serviço** (`marketing-backend`: Docker, conexão com o banco, autenticação/autorização, padrões do projeto) — sem as funcionalidades de análise ainda implementadas. As features abaixo ficam definidas aqui como especificação para a Fase 2 (roadmap, seção 10):

- **Posicionamento**: como cada empresa (tenant ou lead/prospecção) se posiciona nas redes — tom, temas, proposta de valor percebida.
- **Conteúdo publicado**: o que está sendo postado, em quais redes.
- **Performance**: quais posts/conteúdos têm mais resultado (engajamento, alcance, quando disponível pela API da rede).
- **Frequência de postagem**: cadência de publicação por rede/empresa.
- **Ação/atividade**: mudanças relevantes de comportamento digital (ex: aumento de frequência, novo posicionamento, campanha nova).

O módulo analisa tanto os dados da **própria empresa-cliente (tenant)** quanto das **empresas/leads prospectados no módulo Comercial** — as duas fontes de análise foram confirmadas como necessárias.

### 4.3 Extração multi-rede (capacidade compartilhada)

Comercial e Marketing compartilham a mesma capacidade de extração de dados públicos de redes sociais e sites — implementada como um módulo de IA dentro de cada backend (`**/ai/**/*.ts`, ver `.claude/skills/pescou-backend-security` seção 4), com saídas diferentes por consumidor:
- Para o **Comercial**: dados de contato (nome, cargo, telefone, e-mail, redes).
- Para o **Marketing**: dados de conteúdo/posicionamento (posts, frequência, engajamento).

O objetivo é extrair o **máximo de redes sociais possível**. Prioridade de implementação (a API oficial da Meta primeiro, por ser a mais compliant e já mapeada no PRD; demais redes entram por ordem de valor x risco de compliance):

1. **Meta (Facebook/Instagram)** — via Graph API oficial, já detalhado nas seções 4.1.1 e 6.6.
2. **LinkedIn** — alto valor para B2B, porém com Terms of Service historicamente muito restritivos contra scraping/extração automatizada (risco jurídico maior — ver seção 9).
3. **Site institucional da empresa** — extração de dados de contato/conteúdo publicados publicamente.
4. **Outras redes (TikTok, YouTube, X/Twitter, Google Business Profile, etc.)** — avaliadas e priorizadas conforme demanda, cada uma com sua própria análise de API oficial disponível x risco de compliance antes de ser implementada.

Cada rede é implementada como um **conector plugável** dentro do módulo de extração, para permitir adicionar novas fontes sem redesenhar o pipeline.

### 4.4 Acesso
Login e senha com autenticação JWT própria, com claim de módulo(s) que o usuário pode acessar.

## 5. Fora de escopo (fases futuras)

- **Funcionalidades** do módulo Marketing (só a estrutura do serviço entra no MVP — ver 4.2).
- Módulos Financeiro, Admin avançado, etc.
- Autonomia total da IA (contato automático sem aprovação humana).
- **Módulo de WhatsApp** — integração com WhatsApp Business API para disparo de follow-up em escala para os leads dos tenants.
- **Módulo de E-mail** — disparo de follow-up em escala por e-mail para os leads dos tenants.
- Disparo automatizado de mensagens em massa (fica para avaliação futura, considerando ToS da Meta/WhatsApp e LGPD).
- Conectores de extração além de Meta (LinkedIn, site institucional, demais redes) — entram por fase, conforme priorização de valor x risco de compliance (seção 4.3).

## 6. Arquitetura técnica

### 6.1 Repositórios/serviços (desacoplados, cada um em Docker)

**Estado atual (implementado):** para começar, o backend é **único** (`pescou-backend/`), centralizando conexão com banco, autenticação e usuários/permissões — decisão deliberada para simplificar o início; a separação por módulo de negócio (`comercial-backend`, `marketing-backend`) fica para quando houver necessidade real de escalar/deployar cada módulo de forma independente.

- `pescou-backend/` — NestJS (Node.js/TypeScript) + TypeORM. Contém hoje: conexão com Postgres (schema `core`), módulo `tenants` (CRUD de empresas-clientes, admin da plataforma), módulo `usuarios` (papéis/permissões, escopado por tenant), módulo `auth` (JWT/Passport, login, guards). Segue o padrão C-S-R-M (Controller-Service-Repository-Mapper — ver skill `pescou-backend-architecture`). As regras de negócio dos módulos Comercial/Marketing (leads, funil, follow-up, posicionamento) entram como novos módulos NestJS dentro deste mesmo backend, até que façam sentido como serviços separados.
- `pescou-frontend/` — Nuxt 4 / Vue 3 (Composition API), **único para todos os módulos**: hoje tem login (JWT) e um dashboard placeholder; funil visual, analytics, etc. entram conforme os módulos de negócio forem implementados no backend.
- `core/` — não é código de produto: guias de infraestrutura/conectividade (Cloud SQL Proxy, gcloud, GitHub SSH). Ver `core/README.md`.

Os agentes de IA do produto (prospecção, extração multi-rede, qualificação, análise de marketing) **não são um serviço decoupled à parte** — vivem dentro do `pescou-backend` (módulo `ai` do NestJS, ver `.claude/skills/pescou-backend-security` seção 4), seguindo o mesmo padrão do projeto anterior do time (orquestração de IA embutida no backend). Ainda não implementado — entra junto com o módulo Comercial.

Se/quando um módulo de negócio precisar escalar ou fazer deploy independente do resto, ele é extraído para seu próprio `<modulo>-backend/`, reaproveitando os módulos `auth`/`usuarios`/`tenants` (como biblioteca compartilhada ou serviço de auth central — decisão a tomar nesse momento).

### 6.2 Autenticação e autorização entre módulos

- Autenticação (login, emissão de JWT) é centralizada — o módulo `auth` do `pescou-backend` emite o token usado por toda a aplicação; se um módulo de negócio for extraído para serviço próprio no futuro, ele valida o mesmo token (via chave/segredo compartilhado ou um `auth-service` dedicado, a decidir nesse momento).
- O JWT carrega `tenant_id`, `user_id`, `role` (implementado) — a lista de **módulos habilitados** por tenant já existe na entidade `Tenant`, mas ainda não é usada para autorização granular por módulo (pendente de quando o segundo módulo de negócio existir).

### 6.3 Deploy (GCP)

- **Compute**: Cloud Run (um serviço por container — hoje `pescou-backend` e `pescou-frontend`; novos serviços conforme módulos forem extraídos).
- **Banco de dados**: uma única instância Postgres via Cloud SQL, com **schema separado por módulo** (`core` já implementado; `comercial`, `marketing`, ... quando os respectivos módulos existirem) — mantém isolamento lógico de entidades/regras, com custo/operação de uma instância só.
- **Segredos**: Secret Manager (chaves de API da Meta e demais redes, credenciais de IA, etc.).
- **Observabilidade**: Cloud Logging + Cloud Monitoring (ou OpenTelemetry como camada de instrumentação, exportando para o GCP).

### 6.4 Multi-tenancy

- Todo dado sensível, em qualquer schema de módulo, carrega `tenant_id` e é isolado por tenant (estratégia inicial: `tenant_id` em todas as tabelas + row-level security; reavaliar schema-por-tenant se o volume exigir).
- JWT carrega claim de `tenant_id` (além de `user_id`/`role`/módulos habilitados), usado para autorizar toda requisição em qualquer backend.
- Papel de **admin da plataforma** (operador) é a única exceção com acesso cross-tenant, para onboarding e suporte.

### 6.5 Segurança

- Autenticação JWT própria (login/senha), hashing de senha com bcrypt/argon2.
- Service accounts do GCP com princípio de menor privilégio, por serviço.
- Segredos nunca em código — sempre via Secret Manager.
- Tokens OAuth de cada rede social, por tenant, armazenados de forma criptografada, nunca em texto plano; renovação/revogação tratada explicitamente (ver 6.6).

### 6.6 Integração Meta por tenant (OAuth)

- Cada tenant conecta sua própria conta de anúncios/Business Manager da Meta via fluxo OAuth durante o onboarding.
- Backend armazena o access/refresh token do tenant de forma criptografada, associado ao `tenant_id`.
- Necessário monitorar expiração/revogação de token por tenant e sinalizar no painel quando a reconexão for necessária.
- Permissões como `leads_retrieval` exigem **App Review + Business Verification da Meta** — processo com prazo de aprovação da própria Meta (ver riscos, seção 9).
- O mesmo padrão de conexão OAuth por tenant se repete conforme novas redes (LinkedIn, etc.) forem adicionadas ao conector de extração (seção 4.3).

### 6.7 Padrões de engenharia

Padronizados como skills do Claude Code em `.claude/skills/pescou-*` (adaptadas do padrão do projeto anterior do time, internamente "Hera") — aplicadas automaticamente ao escrever/revisar código deste repositório:

- **Arquitetura de backend**: todo módulo NestJS segue o padrão **C-S-R-M** (Controller-Service-Repository-Mapper) — ver `pescou-backend-architecture` e o workflow `pescou-create-module`.
- **Nomenclatura em português**: funções, variáveis e métodos de lógica de negócio em português (`buscarLead`, `qualificarLead`), termos técnicos universais em inglês (`id`, `jwt`, `url`) — ver `pescou-clean-code`.
- **Logging**: `Logger` do `@nestjs/common` (nunca `console.log`) — ver `pescou-clean-code`.
- **Componentização frontend**: Vue 3 Composition API (`script setup`), padrão dumb/smart components — ver `pescou-frontend-patterns`.
- **Segurança de backend**: autenticação, autorização/multi-tenant, HTTP, validação, banco de dados, IA/WebSocket — ver `pescou-backend-security`; auditoria completa sob demanda em `pescou-security-audit`.
- **QA pré-commit**: checklist obrigatório antes de considerar uma tarefa concluída — ver `pescou-qa-checklist`.
- **Git flow**: branches `main`/`develop`/`feat/*`/`fix/*`/`refactor/*`, Conventional Commits — ver `pescou-git-flow`.
- **Revisão de código**: checklist de PR — ver `pescou-code-review`.
- Lint/format: ESLint + Prettier, mesmo padrão em todos os `-backend/` e no `frontend/`.
- CI/CD: a definir (GitHub Actions é a opção padrão sugerida) — pipeline por serviço, deploy independente.
- Cada serviço com seu próprio `Dockerfile` e pipeline de deploy independente.

## 7. Fluxo de dados (alto nível)

```
Onboarding do tenant (empresa-cliente) + OAuth Meta (e futuras redes)
        │
        ▼
   Prospecção (IA) ──► Meta API + extração multi-rede
        │
        ├──► [Comercial] Captação/Extração (dados de contato)
        │            │
        │            ▼
        │      Qualificação (IA classifica/pontua)
        │            │
        │            ▼
        │      Funil de vendas (estágios) ◄──► Follow-up (IA sugere, humano executa)
        │            │
        │            ▼
        │      Analytics Comercial
        │
        └──► [Marketing] Extração de conteúdo/posicionamento (Fase 2)
                     │
                     ▼
               Analytics de Marketing (Fase 2)
```

## 8. Requisitos não funcionais

- **LGPD/privacidade**: o sistema extrai e armazena dados pessoais (nomes, contatos) de fontes públicas — é necessário mapear base legal de tratamento, política de retenção e mecanismo de remoção de dados a pedido do titular.
- **Conformidade por rede social**: cada rede (Meta, LinkedIn, etc.) tem seus próprios Termos de Uso quanto à extração de dados — a conformidade deve ser avaliada rede a rede antes de ativar o conector correspondente (ver seção 4.3 e riscos).
- **Rate limits**: uso de cada API de rede social precisa de controle de taxa e filas para não estourar limites, por tenant.
- **Escalabilidade**: arquitetura desacoplada em Cloud Run permite escalar cada serviço/módulo de forma independente.
- **Custo**: monitorar custo de chamadas de IA (multi-modelo) e de infraestrutura GCP conforme volume de leads/empresas processados.

## 9. Riscos e pontos em aberto

- **Compliance Meta + LGPD**: extração de dados públicos de perfis/páginas precisa de validação jurídica antes de ir para produção — está listado como risco, não como bloqueio, mas deve ser resolvido antes do lançamento.
- **Compliance por rede além da Meta**: redes como **LinkedIn** perseguem ativamente (inclusive judicialmente) a extração automatizada de dados de suas páginas — cada novo conector de extração multi-rede (seção 4.3) precisa de avaliação jurídica própria antes de ir para produção, não só a Meta.
- **App Review / Business Verification da Meta**: permissões como `leads_retrieval` exigem aprovação da própria Meta, com prazo fora do nosso controle — pode impactar a data de lançamento do MVP. Recomenda-se iniciar esse processo o quanto antes, em paralelo ao desenvolvimento.
- **Onboarding do tenant via OAuth**: fluxo de conexão da conta de anúncios de cada empresa-cliente precisa ser simples o bastante para não travar a ativação de novos tenants; tratar bem os casos de token expirado/revogado.
- **Escala de chamadas às APIs de redes sociais**: volume esperado de empresas/leads ainda não dimensionado — impacta o desenho de filas e rate limiting (por tenant, para evitar que um tenant consuma a cota de outro).
- **Critérios de qualificação**: os critérios exatos de pontuação de conversão (o que a IA deve considerar) ainda precisam ser definidos com o time comercial.
- **Isolamento multi-tenant**: estratégia inicial (`tenant_id` + row-level security) precisa de testes de segurança para garantir que não há vazamento de dados entre tenants.
- **Auth centralizada entre módulos**: decidir, antes do primeiro módulo além do Comercial entrar em produção, se a autenticação continua embutida no `comercial-backend` ou se é extraída para um serviço dedicado.

## 10. Roadmap por fases

- **Fase 1 (MVP)**: módulo Comercial completo — onboarding de tenants com OAuth Meta, prospecção, captação/extração (Meta), qualificação, funil de vendas, follow-up manual in-app, analytics, login JWT multi-tenant, multi-módulo. Módulo Marketing entra apenas como esqueleto de serviço (`marketing-backend`), sem features.
- **Fase 2**: funcionalidades completas do módulo Marketing (posicionamento, conteúdo, performance, frequência) + novos conectores de extração multi-rede (LinkedIn, site institucional, e demais conforme priorização).
- **Fase 3**: módulos de follow-up em escala — WhatsApp Business API e E-mail.
- **Fases seguintes**: demais módulos (Financeiro, Admin avançado, etc.), conforme priorização do negócio.
