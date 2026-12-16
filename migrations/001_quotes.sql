create table if not exists quotes (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  company text not null default '',
  email text not null,
  phone text not null,
  destination_country text not null,
  vehicle_id text not null,
  vehicle_label text not null,
  quantity integer not null,
  comment text not null default ''
);
