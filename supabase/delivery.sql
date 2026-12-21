-- Optional personal deployment only. Run as database owner.
begin;
create role santa_delivery nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant usage on schema public to santa_delivery;
grant select(owner_id,version,payload), update(version,payload) on public.santa_workspace to santa_delivery;
create function santa.delivery_owner() returns uuid language sql stable security definer set search_path='' as $$
 select u.id from auth.users u join santa.organizer o on lower(u.email)=o.email
 where u.email_confirmed_at is not null and u.raw_app_meta_data->>'provider'='google'
$$;
revoke all on function santa.delivery_owner() from public,anon,authenticated;
grant execute on function santa.delivery_owner() to santa_delivery;
create policy delivery_read on public.santa_workspace for select to santa_delivery
 using (owner_id=(select santa.delivery_owner()));
create policy delivery_write on public.santa_workspace for update to santa_delivery
 using (owner_id=(select santa.delivery_owner())) with check (owner_id=(select santa.delivery_owner()));
commit;
