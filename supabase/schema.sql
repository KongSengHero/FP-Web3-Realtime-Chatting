-- Realtime Chatting schema. Supabase Dashboard > SQL Editor > paste > Run. Then run seed.sql.
-- Re-running wipes all app data.

-- Remove the old Supabase-Auth version of this project, if it exists.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.friendships, public.messages, public.rooms, public.categories,
    public.users, public.profiles cascade;

-- USERS (own login: bcrypt hash, never the plain password) ─────────────────
create table public.users (
    id            uuid primary key default gen_random_uuid(),
    username      text not null check (username ~ '^[A-Za-z0-9_]{3,24}$'),
    password_hash text not null,
    avatar_path   text, -- file name in backend/uploads, null = letter circle
    created_at    timestamptz not null default now()
);
-- "Alice" and "alice" count as the same username.
create unique index users_username_lower_idx on public.users (lower(username));

-- CATEGORIES ────────────────────────────────────────────────────────────────
create table public.categories (
    id   int generated always as identity primary key,
    name text not null unique
);

-- ROOMS (the main record) ───────────────────────────────────────────────────
create table public.rooms (
    id          uuid primary key default gen_random_uuid(),
    title       text not null check (char_length(title) between 3 and 80),
    description text not null check (char_length(description) between 1 and 500),
    category_id int  not null references public.categories (id),
    owner_id    uuid not null references public.users (id) on delete cascade,
    status      text not null default 'open' check (status in ('open', 'closed')), -- closed = read-only chat
    image_path  text, -- file name in backend/uploads, null = placeholder
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);
create index rooms_category_idx on public.rooms (category_id);
create index rooms_owner_idx on public.rooms (owner_id);

-- MESSAGES ──────────────────────────────────────────────────────────────────
create table public.messages (
    id         uuid primary key default gen_random_uuid(),
    room_id    uuid not null references public.rooms (id) on delete cascade,
    user_id    uuid not null references public.users (id) on delete cascade,
    content    text not null check (char_length(content) between 1 and 1000),
    created_at timestamptz not null default now()
);
create index messages_room_created_idx on public.messages (room_id, created_at desc);

-- FRIENDSHIPS ───────────────────────────────────────────────────────────────
create table public.friendships (
    id           uuid primary key default gen_random_uuid(),
    requester_id uuid not null references public.users (id) on delete cascade,
    addressee_id uuid not null references public.users (id) on delete cascade,
    status       text not null default 'pending' check (status in ('pending', 'accepted')),
    created_at   timestamptz not null default now(),
    check (requester_id <> addressee_id)
);
-- One row per pair, whichever direction it was sent.
create unique index friendships_pair_idx on public.friendships (
    least(requester_id, addressee_id), greatest(requester_id, addressee_id)
);

-- ACCESS ────────────────────────────────────────────────────────────────────
-- All rules (who may edit what) live in the Express server, which uses the service_role key.
-- RLS is switched on with NO policies only so the public anon key can read or write nothing.
alter table public.users       enable row level security;
alter table public.categories  enable row level security;
alter table public.rooms       enable row level security;
alter table public.messages    enable row level security;
alter table public.friendships enable row level security;
