import * as z from "zod";

// Server environment, checked once at startup.
export const envSchema = z.object({
    PORT: z.coerce.number().int().positive().default(3000),
    NODE_ENV: z.string().default("development"),
    SESSION_SECRET: z.string().min(32, { error: "SESSION_SECRET: at least 32 random characters" }),
    SUPABASE_URL: z.url(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
});

// ── Auth ─────────────────────────────────────────────────────────────────────
const username = z.string().trim().regex(/^[A-Za-z0-9_]{3,24}$/, { error: "Username: 3-24 letters, numbers or _" });
// bcrypt only uses the first 72 bytes.
const password = z
    .string()
    .min(8, { error: "Password: at least 8 characters" })
    .max(72, { error: "Password: at most 72 characters" });

export const registerSchema = z.object({ username, password });
export const loginSchema = z.object({
    username: z.string().trim().min(1, { error: "Enter your username" }),
    password: z.string().min(1, { error: "Enter your password" }),
});
export const changeUsernameSchema = z.object({ username });
export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, { error: "Enter your current password" }),
    newPassword: password,
});

// ── Rooms ────────────────────────────────────────────────────────────────────
export const ROOM_STATUSES = ["open", "closed"] as const;

// Multipart form fields arrive as strings.
export const roomInputSchema = z.object({
    title: z.string({ error: "Title is required" }).trim().min(3, { error: "Title: 3-80 characters" }).max(80, { error: "Title: 3-80 characters" }),
    description: z
        .string({ error: "Description is required" })
        .trim()
        .min(1, { error: "Description is required" })
        .max(500, { error: "Description: at most 500 characters" }),
    category_id: z.coerce.number({ error: "Pick a category" }).int().positive({ error: "Pick a category" }),
    status: z.enum(ROOM_STATUSES, { error: "Status must be open or closed" }),
    remove_image: z.enum(["true", "false"]).optional(),
});

export const roomQuerySchema = z.object({
    q: z.string().trim().max(50).optional(),
    category: z.coerce.number().int().positive().optional(),
    mine: z.literal("1").optional(),
});

export const idParamSchema = z.object({ id: z.uuid({ error: "Invalid id" }) });

// ── Friends ──────────────────────────────────────────────────────────────────
export const friendRequestSchema = z.object({ userId: z.uuid({ error: "Invalid user" }) });
export const userSearchSchema = z.object({ q: z.string().trim().min(2, { error: "Type at least 2 characters" }).max(24) });

// ── Socket ───────────────────────────────────────────────────────────────────
export const joinRoomSchema = z.object({ roomId: z.uuid() });
export const sendMessageSchema = z.object({
    roomId: z.uuid(),
    content: z.string().trim().min(1, { error: "Message is empty" }).max(1000, { error: "Message: at most 1000 characters" }),
});
