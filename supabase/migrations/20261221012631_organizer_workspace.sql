create table santa.organizer (singleton boolean primary key default true check(singleton), email text unique not null);
alter table santa.organizer enable row level security;
revoke all on santa.organizer from public,anon,authenticated;

create function santa.is_organizer() returns boolean language sql stable security definer set search_path='' as $$
 select exists (
 select 1 from auth.users u join auth.identities i on i.user_id=u.id
 join santa.organizer o on o.email=lower(u.email)
 where u.id=auth.uid() and u.email_confirmed_at is not null
 and i.provider='google' and lower(i.identity_data->>'email')=o.email
 and u.raw_app_meta_data->>'provider'='google'
 );
$$;
revoke all on function santa.is_organizer() from public,anon;
grant execute on function santa.is_organizer() to authenticated;

create table public.santa_workspace (
 owner_id uuid primary key references auth.users(id),
 version integer not null check(version>0),
 payload text not null check(length(payload) between 40 and 8000000)
);
alter table public.santa_workspace enable row level security;
revoke all on public.santa_workspace from public,anon,authenticated;
grant select,insert,update on public.santa_workspace to authenticated;
create policy organizer_only on public.santa_workspace for all to authenticated
 using (owner_id=(select auth.uid()) and (select santa.is_organizer()))
 with check (owner_id=(select auth.uid()) and (select santa.is_organizer()));
