create or replace function public.is_events_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and (
        p.role = 'direction'
        or (p.role = 'secretaire' and p.admin_access = true)
      )
  );
$$;

grant execute on function public.is_events_editor() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ts1-event-media',
  'ts1-event-media',
  true,
  104857600,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists ts1_event_media_insert on storage.objects;
create policy ts1_event_media_insert
on storage.objects for insert to authenticated
with check (bucket_id = 'ts1-event-media' and public.is_events_editor());

drop policy if exists ts1_event_media_delete on storage.objects;
create policy ts1_event_media_delete
on storage.objects for delete to authenticated
using (bucket_id = 'ts1-event-media' and public.is_events_editor());

drop policy if exists site_content_events_editor_update on public.site_content;
create policy site_content_events_editor_update
on public.site_content for update to authenticated
using (id = 'main' and public.is_events_editor())
with check (id = 'main' and public.is_events_editor());

create or replace function public.guard_site_content_events_editor()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_events_editor()
     and not public.is_ceo()
     and (new.content - 'events') is distinct from (old.content - 'events') then
    raise exception 'Le secrétaire autorisé peut modifier uniquement les événements.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_site_content_events_editor on public.site_content;
create trigger guard_site_content_events_editor
before update on public.site_content
for each row execute function public.guard_site_content_events_editor();
