-- Checklist Ingati — schema Supabase
-- Rode isto no SQL editor do seu projeto Supabase (Project > SQL Editor > New query).

-- gen_random_uuid() já vem habilitado por padrão nos projetos Supabase (extensão pgcrypto).
-- Se der erro "function gen_random_uuid() does not exist", rode antes:
-- create extension if not exists pgcrypto;

-- 1. Perfis (estende auth.users com nome e papel)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('engineer', 'dibujante')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: leitura por qualquer usuário autenticado"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles: usuário edita o próprio perfil"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

create policy "profiles: usuário cria o próprio perfil"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- 2. Projetos (criados pelo engenheiro, atribuídos a um dibujante)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client text,
  created_by uuid not null references public.profiles (id),
  assigned_to uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "projects: engenheiro vê os que criou"
  on public.projects for select
  to authenticated
  using (
    created_by = auth.uid()
    or assigned_to = auth.uid()
  );

create policy "projects: engenheiro cria projetos"
  on public.projects for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'engineer')
    and created_by = auth.uid()
  );

create policy "projects: engenheiro atualiza os que criou"
  on public.projects for update
  to authenticated
  using (created_by = auth.uid());

-- 3. Progresso do checklist por projeto
-- item_id referencia os IDs fixos definidos em src/lib/checklistData.ts (não há tabela de template
-- porque a lista de itens é a mesma para todo projeto e vive no código, versionada junto com o app).
create table if not exists public.checklist_progress (
  project_id uuid not null references public.projects (id) on delete cascade,
  item_id text not null,
  checked boolean not null default false,
  checked_by uuid references public.profiles (id),
  checked_at timestamptz,
  primary key (project_id, item_id)
);

alter table public.checklist_progress enable row level security;

create policy "progress: engenheiro ou dibujante do projeto pode ler"
  on public.checklist_progress for select
  to authenticated
  using (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id
        and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "progress: engenheiro ou dibujante do projeto pode gravar"
  on public.checklist_progress for insert
  to authenticated
  with check (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id
        and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );

create policy "progress: engenheiro ou dibujante do projeto pode atualizar"
  on public.checklist_progress for update
  to authenticated
  using (
    exists (
      select 1 from public.projects pr
      where pr.id = project_id
        and (pr.created_by = auth.uid() or pr.assigned_to = auth.uid())
    )
  );
