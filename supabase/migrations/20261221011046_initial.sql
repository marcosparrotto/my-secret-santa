create schema santa;
revoke all on schema santa from public;
create table santa.events (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null,
 name text not null check(trim(name)<>''), settings jsonb not null default '{}',
 version int not null default 1, archived_at timestamptz
);
create table santa.participants (
 event_id uuid references santa.events not null, id uuid default gen_random_uuid(),
 name text not null check(trim(name)<>''), phone text not null, is_owner boolean not null default false,
 primary key(event_id,id)
);
create unique index one_owner on santa.participants(event_id) where is_owner;
create table santa.couples (
 event_id uuid not null, member uuid not null, partner uuid not null,
 primary key(event_id,member), check(member<>partner),
 foreign key(event_id,member) references santa.participants,
 foreign key(event_id,partner) references santa.participants,
 unique(event_id,member,partner),
 foreign key(event_id,partner,member) references santa.couples(event_id,member,partner) deferrable initially deferred
);
create table santa.draws (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references santa.events,
 snapshot jsonb not null, created_at timestamptz not null default now(),
 expires_at timestamptz, closed_at timestamptz, cancelled_at timestamptz
);
create unique index current_draw on santa.draws(event_id) where cancelled_at is null;
create table santa.draw_members (
 draw_id uuid references santa.draws, id uuid, snapshot jsonb not null,
 primary key(draw_id,id)
);
create table santa.assignments (
 draw_id uuid, giver uuid, recipient uuid not null, primary key(draw_id,giver),
 unique(draw_id,recipient), check(giver<>recipient),
 foreign key(draw_id,giver) references santa.draw_members,
 foreign key(draw_id,recipient) references santa.draw_members
);
create unique index no_reciprocal on santa.assignments(draw_id,least(giver,recipient),greatest(giver,recipient));
create table santa.invitations (
 draw_id uuid, giver uuid, digest bytea unique not null, encrypted_token bytea not null,
 revoked_at timestamptz, primary key(draw_id,giver),
 foreign key(draw_id,giver) references santa.assignments
);
create table santa.activity (
 operation_id uuid primary key, draw_id uuid not null references santa.draws,
 giver uuid, action text not null, occurred_at timestamptz not null default now(),
 foreign key(draw_id,giver) references santa.invitations
);
do $$ declare t text; begin
 for t in select tablename from pg_tables where schemaname='santa' loop
 execute format('alter table santa.%I enable row level security',t);
 end loop;
end $$;
