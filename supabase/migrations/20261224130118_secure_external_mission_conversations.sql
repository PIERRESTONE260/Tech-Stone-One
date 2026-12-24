create table if not exists public.external_mission_access_grants (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null unique references public.external_missions(id) on delete cascade,
  external_user_id uuid not null unique references auth.users(id) on delete cascade,
  email_verified_at timestamptz not null,
  invited_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists external_mission_access_grants_user_idx
  on public.external_mission_access_grants(external_user_id);

create table if not exists public.external_mission_messages (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.external_missions(id) on delete cascade,
  sender_user_id uuid not null references auth.users(id),
  sender_type text not null check (sender_type in ('member','external')),
  body text not null check (char_length(trim(body)) between 1 and 10000),
  created_at timestamptz not null default now()
);

create index if not exists external_mission_messages_timeline_idx
  on public.external_mission_messages(mission_id, created_at desc);

alter table public.external_mission_access_grants enable row level security;
alter table public.external_mission_messages enable row level security;

drop policy if exists external_mission_grants_direction_read on public.external_mission_access_grants;
create policy external_mission_grants_direction_read
on public.external_mission_access_grants for select to authenticated
using (public.is_direction());

drop policy if exists external_mission_grants_external_read on public.external_mission_access_grants;
create policy external_mission_grants_external_read
on public.external_mission_access_grants for select to authenticated
using (external_user_id = (select auth.uid()) and revoked_at is null);

drop policy if exists external_mission_messages_read on public.external_mission_messages;
create policy external_mission_messages_read
on public.external_mission_messages for select to authenticated
using (
  public.is_direction()
  or exists (
    select 1 from public.external_missions m
    where m.id = external_mission_messages.mission_id
      and m.status = 'accepted'
      and m.assigned_to = (select auth.uid())
  )
  or exists (
    select 1
    from public.external_mission_access_grants g
    join public.external_missions m on m.id = g.mission_id
    where g.mission_id = external_mission_messages.mission_id
      and g.external_user_id = (select auth.uid())
      and g.email_verified_at is not null
      and g.revoked_at is null
      and m.status = 'accepted'
  )
);

drop policy if exists external_mission_messages_member_insert on public.external_mission_messages;
create policy external_mission_messages_member_insert
on public.external_mission_messages for insert to authenticated
with check (
  sender_type = 'member'
  and sender_user_id = (select auth.uid())
  and exists (
    select 1 from public.external_missions m
    where m.id = external_mission_messages.mission_id
      and m.assigned_to = (select auth.uid())
      and m.status = 'accepted'
  )
);

drop policy if exists external_mission_messages_external_insert on public.external_mission_messages;
create policy external_mission_messages_external_insert
on public.external_mission_messages for insert to authenticated
with check (
  sender_type = 'external'
  and sender_user_id = (select auth.uid())
  and exists (
    select 1
    from public.external_mission_access_grants g
    join public.external_missions m on m.id = g.mission_id
    where g.mission_id = external_mission_messages.mission_id
      and g.external_user_id = (select auth.uid())
      and g.email_verified_at is not null
      and g.revoked_at is null
      and m.status = 'accepted'
  )
);

grant select on public.external_mission_access_grants to authenticated;
grant select, insert on public.external_mission_messages to authenticated;
