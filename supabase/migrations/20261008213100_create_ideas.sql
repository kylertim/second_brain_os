create table public.ideas (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    default auth.uid()
    references auth.users (id),

  title text not null,
  content text not null default '',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index ideas_user_id_created_at_idx
  on public.ideas (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger ideas_set_updated_at
before update on public.ideas
for each row
execute function public.set_updated_at();

alter table public.ideas enable row level security;

revoke all on table public.ideas from anon, authenticated;

grant select, insert, update, delete
on table public.ideas
to authenticated;

create policy "ideas_select_own"
on public.ideas
for select
to authenticated
using (
  (select auth.uid()) = user_id
);

create policy "ideas_insert_own"
on public.ideas
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
);

create policy "ideas_update_own"
on public.ideas
for update
to authenticated
using (
  (select auth.uid()) = user_id
)
with check (
  (select auth.uid()) = user_id
);

create policy "ideas_delete_own"
on public.ideas
for delete
to authenticated
using (
  (select auth.uid()) = user_id
);
