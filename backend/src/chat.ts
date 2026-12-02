import type { Request } from "express";
import type { Server } from "socket.io";
import { check, db, USER_FIELDS } from "./db.ts";
import { joinRoomSchema, sendMessageSchema } from "./schemas.ts";

type Ack = (res: { ok: true } | { ok: false; error: string }) => void;

// Spam guard: at most 5 messages per 5 seconds per user.
const MESSAGE_LIMIT = 5;
const MESSAGE_WINDOW_MS = 5000;
// shortcut: map is never pruned (a few numbers per user that ever chatted); fine for a class-sized app.
const recentSends = new Map<string, number[]>();

function allowMessage(userId: string) {
    const now = Date.now();
    const recent = (recentSends.get(userId) ?? []).filter((t) => now - t < MESSAGE_WINDOW_MS);
    if (recent.length >= MESSAGE_LIMIT) return false;
    recent.push(now);
    recentSends.set(userId, recent);
    return true;
}

async function roomStatus(roomId: string): Promise<string | null> {
    const { data, error } = await db.from("rooms").select("status").eq("id", roomId).maybeSingle();
    check(error);
    return data?.status ?? null;
}

let server: Server | null = null;

// Tell every connected client to reload its room list (after a room is created, edited or deleted).
export function announceRoomsChanged() {
    server?.emit("rooms:changed");
}

// Realtime chat. Login comes from the same express-session cookie as the HTTP routes.
export function setupChat(io: Server) {
    server = io;
    io.use((socket, next) => {
        const userId = (socket.request as Request).session?.userId;
        if (!userId) return next(new Error("unauthorized"));
        socket.data.userId = userId;
        next();
    });

    io.on("connection", (socket) => {
        const userId: string = socket.data.userId;
        const reply = (ack: Ack | undefined, res: Parameters<Ack>[0]) => typeof ack === "function" && ack(res);

        // One chat room at a time.
        socket.on("room:join", async (payload: unknown, ack?: Ack) => {
            const parsed = joinRoomSchema.safeParse(payload);
            if (!parsed.success) return reply(ack, { ok: false, error: "Invalid room" });
            try {
                if (!(await roomStatus(parsed.data.roomId))) return reply(ack, { ok: false, error: "Room not found" });
                for (const room of socket.rooms) if (room !== socket.id) await socket.leave(room);
                await socket.join(parsed.data.roomId);
                reply(ack, { ok: true });
            } catch (err) {
                console.error(err);
                reply(ack, { ok: false, error: "Could not join room" });
            }
        });

        socket.on("room:leave", async () => {
            for (const room of socket.rooms) if (room !== socket.id) await socket.leave(room);
        });

        socket.on("message:send", async (payload: unknown, ack?: Ack) => {
            const parsed = sendMessageSchema.safeParse(payload);
            if (!parsed.success) return reply(ack, { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid message" });
            const { roomId, content } = parsed.data;
            if (!socket.rooms.has(roomId)) return reply(ack, { ok: false, error: "Join the room first" });
            if (!allowMessage(userId)) return reply(ack, { ok: false, error: "Slow down: too many messages" });

            try {
                const status = await roomStatus(roomId);
                if (!status) return reply(ack, { ok: false, error: "Room not found" });
                if (status !== "open") return reply(ack, { ok: false, error: "This room is closed" });

                const { data, error } = await db
                    .from("messages")
                    .insert({ room_id: roomId, user_id: userId, content })
                    .select(`id, room_id, content, created_at, user:users(${USER_FIELDS})`)
                    .single();
                check(error);
                io.to(roomId).emit("message:new", data);
                reply(ack, { ok: true });
            } catch (err) {
                console.error(err);
                reply(ack, { ok: false, error: "Could not send message" });
            }
        });
    });
}
