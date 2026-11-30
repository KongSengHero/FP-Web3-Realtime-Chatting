# Realtime Chatting

Chat rooms with live messages. React + TypeScript frontend, Node + Express + Socket.io backend, Supabase (Postgres) as the database.

## Setup

1. **Database**: in Supabase open **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/seed.sql`](supabase/seed.sql).
2. **Backend**: copy `backend/.env.example` to `backend/.env` and fill in:
   - `SESSION_SECRET`: any long random string (the file shows a command that makes one)
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (Supabase > Project Settings > API Keys). This key is secret and stays on the server.
3. Run both, in two terminals:

```
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

Open http://localhost:5173. The Vite dev server forwards `/api`, `/uploads` and `/socket.io` to the backend on port 3000.

## Demo accounts

`seed.sql` creates `demo`, `alice` and `bob`, all with password `demo1234` (stored as a bcrypt hash, never in plain text).
To make your own account, click **Sign up** on the login screen. To test realtime chat, log in as two users in two browsers (or one normal + one private window).

## How it works

- **Login**: `express-session` cookie (httpOnly). Passwords are hashed with bcrypt (`bcryptjs`, 10 rounds). Usernames are unique, ignoring case.
- **All data goes through Express.** The browser never talks to Supabase. The server uses the service_role key and does every check itself: input validation (Zod), "does this category exist", and "is this your room" before edit/delete. RLS is on with no policies, so the public anon key can do nothing.
- **Rooms** (the main record): title, description, category, status (`open` = anyone can chat, `closed` = read only), optional image.
- **Images**: `multer`, JPEG/PNG only (checked by file content, not just the name), max 2 MB, saved in `backend/uploads/` under a random server-made name. Rooms without an image show a placeholder.
- **Chat**: Socket.io shares the login session. Messages are validated, saved, then sent to everyone in the room. Closed rooms refuse new messages.
- **Rate limits**: login/register/password change 10 tries per 15 min per IP, whole API 300 requests per 15 min per IP, chat 5 messages per 5 seconds per user.
- **Errors**: users get a short message. Stack traces and database details only go to the server log.

## Code layout

```
backend/src
  index.ts           app setup: session, rate limit, routes, static uploads, socket
  routes/auth.ts     register, login, logout, me, change username/password
  routes/rooms.ts    categories, list/search/filter, detail, create, update, delete, message history
  routes/friends.ts  list, search users, send/accept/remove requests
  chat.ts            Socket.io: join room, send message
  uploads.ts         multer + image checks
  schemas.ts         Zod input rules
frontend/src
  pages/             Chat, Friends, Profile (+ Layout); login screen shows when logged out
  features/          auth, rooms, chat, friends, profile
  lib/, components/  shared API client, socket, toasts, UI pieces
supabase/            schema.sql, seed.sql
```

## Assignment checklist

| Requirement | Where |
| --- | --- |
| Register, login, logout; unique usernames; hashed passwords | `routes/auth.ts`, `AuthScreen` |
| Browse list + detail view | Chat page: room list on the left, room details + chat on the right (`/rooms/:id`) |
| Create with title, description, category, status (open/closed) | "New room" form, `POST /api/rooms` |
| Owner-only update and delete, delete asks for confirmation | Edit/Delete on room details; server checks owner (`findOwnRoom`) |
| Keyword search **and** category filter | Room list search box + category dropdown |
| One optional JPEG/PNG image, max 2 MB, placeholder | Room form; `uploads.ts` |
| Feedback: success toasts, validation errors, empty lists, "Room not found" | throughout |
| Express with auth and main routes in separate files | `routes/auth.ts`, `routes/rooms.ts` |
| Related tables with foreign keys (users, categories, rooms) | `schema.sql` (Postgres on Supabase instead of MySQL) |
| schema.sql + seed.sql, 4 categories, 10 rooms, demo account | `supabase/` |
| Parameterized queries | Supabase query builder sends values separately; LIKE wildcards escaped |
| Server validates fields, ids, status; category must exist | `schemas.ts`, `assertCategoryExists` |
| Session login | `express-session` |
| multer with type/size checks, server filenames | `uploads.ts` |
| No secrets or stack traces in responses; example env file | `http.ts` error handler, `backend/.env.example` |
