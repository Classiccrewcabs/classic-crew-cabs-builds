-- Admin-editable messages shown on the public site (e.g. when there are
-- no trucks for sale). One row per message, keyed by a fixed name.
create table if not exists site_messages (
  key text primary key,
  heading text not null,
  body text not null default '',
  button_label text not null default '',
  button_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table site_messages enable row level security;

drop policy if exists "site_messages are publicly readable" on site_messages;
create policy "site_messages are publicly readable"
  on site_messages for select
  using (true);

drop policy if exists "site_messages are writable by authenticated users" on site_messages;
create policy "site_messages are writable by authenticated users"
  on site_messages for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

insert into site_messages (key, heading, body, button_label, button_url) values
  ('no_trucks_for_sale',
   'We don''t have any completed trucks for sale at the moment.',
   'Contact us to start your build. Classic Crew Cabs specializes in frame-off restorations of 1967–1979 Ford crew cab trucks, built to your spec.',
   'Start Your Build',
   'https://classiccrewcabs.com/pages/contact'),
  ('no_project_trucks',
   'We don''t have any project trucks for sale at the moment.',
   'Contact us to start your build. Classic Crew Cabs specializes in frame-off restorations of 1967–1979 Ford crew cab trucks, built to your spec.',
   'Start Your Build',
   'https://classiccrewcabs.com/pages/contact')
on conflict (key) do nothing;
