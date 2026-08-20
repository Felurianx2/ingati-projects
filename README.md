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
   (cria as tabelas `profiles`, `projects`, `checklist_progress` e as
   policies de RLS).
5. Em **Authentication > Providers**, confirme que "Email" está habilitado.
   Por padrão o Supabase exige confirmação de e-mail antes do login — para
   testar rápido internamente, você pode desativar isso em
   **Authentication > Settings > Email Auth > Confirm email**.

## Fluxo de uso

1. Um usuário cria conta escolhendo o perfil **Engenheiro**.
2. Os dibujantes criam suas próprias contas escolhendo o perfil **Dibujante**.
3. O engenheiro cria um projeto e atribui a um dibujante.
4. O dibujante vê o projeto na própria lista, abre o checklist e marca os
   itens conforme avança — o progresso é salvo por item, por projeto.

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

- Não há tela de "convidar dibujante" — hoje qualquer pessoa pode se
  cadastrar escolhendo o próprio perfil no signup. Para uso interno real,
  isso deveria ser trocado por convite/atribuição de perfil pelo
  engenheiro (via um admin ou Supabase Edge Function), não auto-declarado.
- Não há edição/exclusão de projeto, nem histórico de quem marcou cada item
  (o dado `checked_by`/`checked_at` já é salvo no banco, mas não é exibido
  na interface ainda).
- Não há upload de arquivos (plantas/desenhos) — o pedido original menciona
  o engenheiro "subir o projeto"; hoje isso é só nome + cliente + atribuição,
  sem anexo.
- Sem testes automatizados.

## Estrutura

```
src/
  lib/            cliente Supabase, dados do checklist, hooks de auth/progresso
  components/     AppShell, TaskRow (checkbox), ProgressBar, StatusPill
  pages/          Login, EngineerDashboard, DibujanteDashboard, ChecklistView
supabase/
  schema.sql      tabelas + RLS policies
PRODUCT.md         registro do produto (register, usuários, princípios)
DESIGN.md          tokens visuais extraídos do groupeingati.com
```
