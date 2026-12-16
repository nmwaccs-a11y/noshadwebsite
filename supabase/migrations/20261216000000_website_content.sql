create table if not exists public.website_content (
  id integer primary key check (id = 1),
  revision text not null default 'initial',
  content jsonb
);

alter table public.website_content enable row level security;
revoke all on public.website_content from anon, authenticated;
grant select, update on public.website_content to service_role;

insert into public.website_content (id) values (1) on conflict (id) do nothing;
