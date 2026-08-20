# Checklist · Croquis et Plans

App interno para a equipe de engenharia/dibujantes acompanhar o checklist de
revisão de desenhos AutoCAD ("Guide de mise en plan — Génie Routier"),
com dois perfis de acesso:

- **Engenheiro**: cria projetos e atribui a um dibujante.
- **Dibujante**: vê os projetos atribuídos a ele e marca os itens do
  checklist conforme executa cada etapa do plano. O progresso fica salvo.

O checklist tem 14 seções (Dessins, Titre, Dessins de référence, Notes,
Légende, Cartouche, Standards, Généralités, État des lieux, Géométrie,
Construction, Présentation, Drainage, Vérification), extraídas do PDF
"Aide-mémoire Croquis et Plans" que você enviou — `src/lib/checklistData.ts`.

O visual (dark, accent verde, tipografia bold) foi extraído do site
institucional **groupeingati.com** e adaptado para uma interface de produto
(ver `DESIGN.md` e `PRODUCT.md` na raiz do projeto para o racional completo).

## ⚠️ Este ambiente não rodou `npm install`

Este projeto foi escrito à mão, arquivo por arquivo — o sandbox onde ele foi
gerado não tem acesso ao registry do npm, então **nunca rodei `npm install`
nem `npm run dev` aqui**. O código está completo e consistente, mas só foi
validado por leitura, não por execução. Rode localmente antes de confiar
nele para produção.

## Como rodar

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

## Configurar o Supabase (obrigatório para login/persistência funcionarem)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **Project Settings > API**, copie a `Project URL` e a `anon public key`.
3. Copie `.env.example` para `.env` e preencha:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
4. No **SQL Editor** do Supabase, rode o conteúdo de `supabase/schema.sql`
   (cria as tabelas `profiles`, `projects` e as policies de RLS).
5. Rode em seguida `supabase/migration_002_project_hub.sql` (no mesmo SQL
   Editor) — cria o briefing do projeto, checklist editável por projeto,
   arquivos (+ bucket de Storage `project-files`), status de revisão e liga
   o tempo real nas tabelas relevantes. Não apaga dados existentes.
6. Em **Authentication > Providers**, confirme que "Email" está habilitado.
   Por padrão o Supabase exige confirmação de e-mail antes do login — para
   testar rápido internamente, você pode desativar isso em
   **Authentication > Settings > Email Auth > Confirm email**.

## Fluxo de uso

1. Um usuário cria conta escolhendo o perfil **Engenheiro**.
2. Os designers criam suas próprias contas escolhendo o perfil **Designer**
   (internamente é o mesmo papel `dibujante` do schema — o nome exibido
   muda por idioma: "Designer" em PT, "Dibujante" em ES, "Dessinateur" em
   FR, "Drafter" em EN).
3. O engenheiro cria um projeto (nome, cliente, tipo — Surveillance/
   Conception/Outro —, caminho de referência da pasta, atribuição a um
   designer). O projeto nasce em **rascunho**, visível só pro engenheiro.
4. Ainda em rascunho, o engenheiro detalha as instruções, anexa arquivos de
   referência (imagens, PDFs) e ajusta o checklist padrão do projeto —
   remove itens que não se aplicam, reescreve o texto de um item, ou
   adiciona itens customizados.
5. Quando pronto, o engenheiro clica **"Enviar para o designer"** — o
   projeto passa a **em execução** e aparece no dashboard do designer.
6. O designer marca os itens do checklist conforme avança, baixa os
   arquivos de referência e sobe suas entregas (plantas, PDFs). Tudo isso
   aparece em tempo real pros dois lados (Supabase Realtime), sem precisar
   recarregar a página.
7. O designer clica **"Enviar para revisão"** quando termina — status vira
   **em revisão**. O engenheiro pode **aprovar** ou **devolver com
   correções** (volta pra "em execução", e o engenheiro pode editar as
   instruções a qualquer momento, mesmo depois de enviado).

## ⚠️ Ao publicar: configure o fallback de SPA

Testei o app rodando de verdade (bundle real com esbuild + Playwright
clicando pelo fluxo). Achei e corrigi 2 problemas reais nesse processo — um
deles só aparece **depois de publicado**, então documento aqui para vocês
não caírem nele:

Como o roteamento (`/`, `/project/:id`) é feito no navegador (client-side),
dar F5 ou abrir um link direto para `/project/algum-id` só funciona se o
servidor souber redirecionar qualquer rota desconhecida para `index.html`.
Sem isso, um refresh na tela de checklist vira 404. Já incluí:

- `vercel.json` — se publicar na Vercel, funciona automaticamente.
- `public/_redirects` — se publicar na Netlify, funciona automaticamente.
- Se for outro host (Nginx, S3, etc.), configure o equivalente de
  "toda rota desconhecida serve `index.html` com status 200" manualmente.

(O outro problema corrigido foi de acessibilidade: na tela de login havia
dois botões com o mesmo texto "Entrar"/"Criar conta" — um para trocar de aba
e outro para enviar o formulário —, o que confunde leitores de tela e
automação. Os textos das abas agora são diferentes dos botões de ação.)

## O que ainda falta para produção

Fui direto ao ponto do que este protótipo **não** resolve ainda, para vocês
não descobrirem isso depois:

- Não há tela de "convidar designer" — hoje qualquer pessoa pode se
  cadastrar escolhendo o próprio perfil no signup. Para uso interno real,
  isso deveria ser trocado por convite/atribuição de perfil pelo
  engenheiro (via um admin ou Supabase Edge Function), não auto-declarado.
- Não há exclusão de projeto (só edição — nome, cliente, tipo, briefing,
  checklist — isso já existe).
- Não há histórico visível de quem marcou/editou cada item (o dado
  `checked_by`/`checked_at` já é salvo no banco, mas não aparece na UI).
- Sem limite de tamanho/tipo de arquivo no upload (o bucket do Storage
  aceita qualquer coisa até o limite padrão do plano Supabase) — se vocês
  quiserem restringir extensões ou tamanho, dá pra configurar isso nas
  policies do bucket ou no client antes do upload.
- Sem testes automatizados.
- Sem notificação (e-mail/push) quando o status do projeto muda — hoje é
  só o Realtime atualizando a tela se ela já estiver aberta; se o designer
  não estiver com o app aberto, só vai ver a mudança no próximo login.

## Estrutura

```
src/
  lib/            cliente Supabase, dados/seed do checklist, hooks (auth, checklist de projeto)
  components/     AppShell, TaskRow, ProgressBar, StatusPill, StatusControl,
                  ProjectFiles, LanguageSwitcher, IngatiMark
  pages/          Login, EngineerDashboard, DibujanteDashboard, ProjectRoute, ProjectView
  i18n/           traduções PT/EN/ES/FR (interface + os 82 itens do checklist)
supabase/
  schema.sql                    tabelas base + RLS policies
  migration_002_project_hub.sql briefing, checklist por projeto, arquivos, status, tempo real
PRODUCT.md         registro do produto (register, usuários, princípios)
DESIGN.md          tokens visuais extraídos do groupeingati.com
```
