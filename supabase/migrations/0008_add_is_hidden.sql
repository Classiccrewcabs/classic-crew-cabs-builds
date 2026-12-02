-- Lets admins hide a build from the public site without deleting it.
alter table builds
  add column if not exists is_hidden boolean not null default false;
