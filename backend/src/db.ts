import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { env } from "./env.ts";

// service_role key: full access. Only this server holds it; every permission check happens in the routes.
export const db = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
});

// Throw on a Supabase error so Express turns it into a generic 500.
export function check(error: PostgrestError | null) {
    if (error) throw new Error(`Database error: ${error.message}`);
}

export const isUniqueViolation = (error: PostgrestError | null) => error?.code === "23505";

// Never select password_hash through these.
export const USER_FIELDS = "id, username, avatar_path";
export const ROOM_FIELDS = `id, title, description, status, image_path, created_at, updated_at, owner_id, category_id,
    category:categories(id, name), owner:users(${USER_FIELDS})`;
