-- Finds the reasons that are due to be erased without reading the whole log.
create index talk_due on talk (workspace_id, day) where erased_at is null;
