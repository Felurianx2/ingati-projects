-- Migração 002 — Project Hub
-- Rode isto no SQL Editor do Supabase DEPOIS de já ter rodado schema.sql.
-- Transforma o projeto de "checklist fixo" em briefing + checklist editável
-- por projeto + troca de arquivos + status de revisão + tempo real.
--
-- NÃO apaga dados existentes (usa ADD COLUMN IF NOT EXISTS / CREATE TABLE IF
-- NOT EXISTS), mas os 2 projetos de teste antigos vão precisar de um
-- project_type e os itens de checklist antigos (tabela checklist_progress,
-- referenciando os ids fixos de checklistData.ts) não são migrados
-- automaticamente para project_checklist_items — são features novas,
-- projetos criados antes desta migração simplesmente não têm checklist
-- até você recriar os itens (ou apagar e recriar o projeto de teste).

-- 1. Projetos: tipo, caminho de referência, briefing e status de revisão
alter table public.projects add column if not exists project_type text not null default 'surveillance'
  check (project_type in ('surveillance', 'conception', 'other'));
alter table public.projects add column if not exists project_type_other text;
alter table public.projects add column if not exists folder_path text;
alter table public.projects add column if not exists description text;
-- draft: engenheiro ainda preparando briefing/checklist/arquivos, designer
--   ainda não vê o projeto.
-- in_progress: enviado ao designer, ele está trabalhando.
-- in_review: designer enviou para o engenheiro revisar.
-- approved: engenheiro aprovou. Engenheiro pode devolver de in_review para
--   in_progress (com correções) a qualquer momento.
alter table public.projects add column if not exists status text not null default 'draft'
  check (status in ('draft', 'in_progress', 'in_review', 'approved'));
alter table public.projects add column if not exists updated_at timestamptz not null default now();

-- 2. Checklist por projeto (substitui a leitura direta de checklistData.ts)
-- Cada projeto tem sua própria cópia de itens, semeada do template global na
-- criação, mas totalmente editável pelo engenheiro depois (texto, remoção,
-- itens novos). Itens sem template_item_id são customizados pelo engenheiro
-- e não têm tradução automática — o texto digitado é o texto exibido, em
-- qualquer idioma da interface.
create table if not exists public.project_checklist_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  section_id text not null, -- um dos 14 ids fixos de checklistData.ts (CHECKLIST_TEMPLATE)
  group_key text check (group_key in ('plan', 'profil')),
  template_item_id text, -- referencia items.<id> nas traduções; null = item customizado
  label_override text, -- texto livre; sobrepõe a tradução quando presente
  order_index integer not null default 0,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

alter table public.project_checklist_items enable row level security;

create policy "project_checklist_items: engenheiro ou designer do projeto lê"
  on public.project_checklist_items for select
  to authenticated
  using (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "project_checklist_items: engenheiro do projeto gerencia"
  on public.project_checklist_items for all
  to authenticated
  using (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.created_by = auth.uid())
  )
  with check (
    exists (select 1 from public.projects pr where pr.id = project_id and pr.created_by = auth.uid())
  );

-- 3. Progresso do checklist: agora referencia project_checklist_items em vez
-- do id fixo do template (checklist_progress antigo fica órfão/sem uso para
-- projetos criados depois desta migração).
-- project_id fica denormalizado aqui (em vez de só via join com
-- project_checklist_items) pra policy ficar simples e pra dar pra filtrar o
-- canal de tempo real por project_id direto.
create table if not exists public.checklist_item_progress (
  project_checklist_item_id uuid primary key references public.project_checklist_items (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  checked boolean not null default false,
  checked_by uuid references public.profiles (id),
  checked_at timestamptz
);

alter table public.checklist_item_progress enable row level security;

create policy "checklist_item_progress: engenheiro ou designer do projeto lê"
  on public.checklist_item_progress for select
  to authenticated
  using (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "checklist_item_progress: engenheiro ou designer do projeto grava"
  on public.checklist_item_progress for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "checklist_item_progress: engenheiro ou designer do projeto atualiza"
  on public.checklist_item_progress for update
  to authenticated
  using (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

-- 4. Arquivos do projeto (metadados; o binário fica no Storage, bucket
-- "project-files"). "brief" = anexado pelo engenheiro no briefing;
-- "deliverable" = entregue pelo designer.
create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  file_size bigint,
  mime_type text,
  category text not null check (category in ('brief', 'deliverable')),
  uploaded_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

alter table public.project_files enable row level security;

create policy "project_files: engenheiro ou designer do projeto lê"
  on public.project_files for select
  to authenticated
  using (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "project_files: engenheiro ou designer do projeto anexa"
  on public.project_files for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "project_files: quem subiu (ou o engenheiro do projeto) remove"
  on public.project_files for delete
  to authenticated
  using (
    uploaded_by = auth.uid()
    or exists (select 1 from public.projects pr where pr.id = project_id and pr.created_by = auth.uid())
  );

-- 5. Storage: bucket privado + policies (caminho dos objetos:
-- "<project_id>/<brief|deliverable>/<arquivo>")
insert into storage.buckets (id, name, public)
values ('project-files', 'project-files', false)
on conflict (id) do nothing;

create policy "project-files storage: engenheiro ou designer do projeto lê"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-files'
    and exists (
      select 1 from public.projects pr
      where pr.id::text = (storage.foldername(name))[1]
        and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "project-files storage: engenheiro ou designer do projeto envia"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-files'
    and exists (
      select 1 from public.projects pr
      where pr.id::text = (storage.foldername(name))[1]
        and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "project-files storage: engenheiro ou designer do projeto remove"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-files'
    and exists (
      select 1 from public.projects pr
      where pr.id::text = (storage.foldername(name))[1]
        and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

-- 6. updated_at automático em qualquer UPDATE de projects (o realtime do
-- briefing/status depende de um timestamp confiável).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

-- 7. O designer não tem UPDATE direto em projects (só o engenheiro, pela
-- policy original de schema.sql) — a única transição de status que o
-- designer faz ("enviar para revisão") passa por esta função
-- security definer, que valida a transição no servidor.
create or replace function public.submit_project_for_review(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.projects
  set status = 'in_review'
  where id = p_project_id
    and assigned_to = auth.uid()
    and status = 'in_progress';

  if not found then
    raise exception 'Não é possível enviar este projeto para revisão.';
  end if;
end;
$$;

grant execute on function public.submit_project_for_review(uuid) to authenticated;

-- 8. Tempo real: publica as tabelas que precisam refletir mudanças ao vivo
-- entre engenheiro e designer (instruções, checklist, progresso, arquivos,
-- status). Se der erro "already member of publication", é porque uma tabela
-- já foi adicionada antes — pode ignorar e rodar o resto.
alter publication supabase_realtime add table public.projects;
alter publication supabase_realtime add table public.project_checklist_items;
alter publication supabase_realtime add table public.checklist_item_progress;
alter publication supabase_realtime add table public.project_files;
