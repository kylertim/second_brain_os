begin;

create extension if not exists pgtap with schema extensions;

select plan(20);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'user-a@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'user-b@example.test');

select ok(
  (
    select c.relrowsecurity
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'ideas'
  ),
  'RLS is enabled on public.ideas'
);

select ok(
  has_table_privilege('authenticated', 'public.ideas', 'SELECT'),
  'authenticated has SELECT on ideas'
);

select ok(
  has_table_privilege('authenticated', 'public.ideas', 'INSERT'),
  'authenticated has INSERT on ideas'
);

select ok(
  has_table_privilege('authenticated', 'public.ideas', 'UPDATE'),
  'authenticated has UPDATE on ideas'
);

select ok(
  has_table_privilege('authenticated', 'public.ideas', 'DELETE'),
  'authenticated has DELETE on ideas'
);

select ok(
  not has_table_privilege('anon', 'public.ideas', 'SELECT'),
  'anon has no SELECT privilege on ideas'
);

select ok(
  not has_table_privilege('anon', 'public.ideas', 'INSERT'),
  'anon has no INSERT privilege on ideas'
);

set local role anon;

select throws_ok(
  $$select * from public.ideas$$,
  '42501',
  null,
  'anon cannot select ideas'
);

select throws_ok(
  $$insert into public.ideas (title, content)
    values ('Anon idea', 'denied')$$,
  '42501',
  null,
  'anon cannot insert ideas'
);

reset role;

set local role authenticated;
set local request.jwt.claim.sub =
  '11111111-1111-1111-1111-111111111111';

select lives_ok(
  $$insert into public.ideas (
      id,
      title,
      content,
      updated_at
    ) values (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      'User A idea',
      'Original',
      '2000-01-01 00:00:00+00'
    )$$,
  'user A can create an idea without supplying user_id'
);

select results_eq(
  $$select user_id::text
    from public.ideas
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid$$,
  array['11111111-1111-1111-1111-111111111111']::text[],
  'user A idea is owned by user A via auth.uid() default'
);

select results_eq(
  $$select title
    from public.ideas
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid$$,
  array['User A idea']::text[],
  'user A can read their own idea'
);

select results_eq(
  $$update public.ideas
    set content = 'Updated by A'
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid
    returning content$$,
  array['Updated by A']::text[],
  'user A can update their own idea'
);

select ok(
  (
    select updated_at > timestamptz '2000-01-01 00:00:00+00'
    from public.ideas
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid
  ),
  'updated_at is maintained by the database trigger'
);

set local request.jwt.claim.sub =
  '22222222-2222-2222-2222-222222222222';

select is_empty(
  $$select id
    from public.ideas
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid$$,
  'user B cannot read user A idea'
);

select is_empty(
  $$update public.ideas
    set content = 'Changed by B'
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid
    returning id$$,
  'user B cannot update user A idea'
);

select is_empty(
  $$delete from public.ideas
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid
    returning id$$,
  'user B cannot delete user A idea'
);

set local request.jwt.claim.sub =
  '11111111-1111-1111-1111-111111111111';

select throws_ok(
  $$insert into public.ideas (
      id,
      user_id,
      title,
      content
    ) values (
      'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      '22222222-2222-2222-2222-222222222222',
      'Spoofed ownership',
      'denied'
    )$$,
  '42501',
  null,
  'user A cannot insert an idea owned by user B'
);

select throws_ok(
  $$update public.ideas
    set user_id = '22222222-2222-2222-2222-222222222222'
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid$$,
  '42501',
  null,
  'user A cannot transfer ownership to user B'
);

select results_eq(
  $$delete from public.ideas
    where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid
    returning id::text$$,
  array['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa']::text[],
  'user A can delete their own idea'
);

select * from finish();

rollback;
