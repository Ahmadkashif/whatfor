-- What was written down before somebody took it back. Its words are erased on the same day as the conversation's own.
create table talk_kept (
  id text primary key, workspace_id text not null references organization(id) on delete cascade, talk_id text not null references talk(id) on delete cascade,
  place text not null, by text not null, ref text not null, amount integer, story text not null, who text, checked text, pressed text not null, advice text not null, script text, answered_at text,
  outcome text not null, outcome_by text not null, outcome_note text not null, outcome_at text not null,
  taken_by text not null, created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index talk_kept_talk on talk_kept (talk_id);
