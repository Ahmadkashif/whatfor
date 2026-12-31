-- One workspace is one company. A place is one of its counters.
create table place (
  id text primary key, workspace_id text not null references organization(id) on delete cascade,
  name text not null collate nocase,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), unique (workspace_id, name)
);
create table house (
  id text primary key, workspace_id text not null unique references organization(id) on delete cascade,
  zone text not null, rule text not null, phone text not null, keep_days integer not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
-- One conversation at the counter. Nothing here says who the sender is: no name, age, country or account.
-- seen holds what the page showed when it was saved. story and seen are erased after the days in house.keep_days.
create table talk (
  id text primary key, workspace_id text not null references organization(id) on delete cascade, place_id text not null references place(id),
  no integer not null, day text not null, by text not null, ref text not null default '', amount integer,
  story text not null default '', who text, checked text, pressed text not null default '[]', liked text,
  advice text not null, script text, seen text not null, answered_at text, erased_at text,
  outcome text, outcome_by text, outcome_note text not null default '', outcome_at text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), unique (workspace_id, no)
);
create index talk_day on talk (workspace_id, day);
create index talk_place on talk (workspace_id, place_id);
create table practice (
  id text primary key, workspace_id text not null references organization(id) on delete cascade,
  person text not null, day text not null, hits integer not null, total integer not null, missed text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index practice_day on practice (workspace_id, day);
