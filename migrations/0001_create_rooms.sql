-- The same tables as createTables in utils/storage/sql-rooms.ts. Never edit this once it is
-- deployed: add another file instead.
create table game_rooms (
  room_key text primary key,
  version bigint not null,
  is_open integer not null,
  purge_at bigint not null,
  state text not null
);

create table waiting_rooms (
  room_key text primary key,
  version bigint not null,
  is_open integer not null,
  purge_at bigint not null,
  state text not null
);

create index waiting_rooms_open on waiting_rooms (is_open);

create table player_check_ins (
  room_key text not null,
  player_id bigint not null,
  checked_in_at bigint not null,
  primary key (room_key, player_id)
);
