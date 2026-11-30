import * as z from "zod";
import { api, messageReply } from "@/lib/api";
import { categorySchema, roomSchema, type Room } from "./schemas";

const roomReply = z.object({ room: roomSchema, message: z.string().optional() });

export type RoomFilters = { q?: string; category?: number; mine?: boolean };

export async function listRooms({ q, category, mine }: RoomFilters) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", String(category));
    if (mine) params.set("mine", "1");
    return (await api(`/rooms?${params}`, z.object({ rooms: z.array(roomSchema) }))).rooms;
}

export const listCategories = async () => (await api("/rooms/categories", z.object({ categories: z.array(categorySchema) }))).categories;

export const getRoom = async (id: string) => (await api(`/rooms/${encodeURIComponent(id)}`, roomReply)).room;

// The form is multipart so it can carry the optional image.
export const createRoom = (form: FormData) => api("/rooms", roomReply, { method: "POST", body: form });
export const updateRoom = (id: string, form: FormData) => api(`/rooms/${id}`, roomReply, { method: "PATCH", body: form });
export const deleteRoom = (id: string) => api(`/rooms/${id}`, messageReply, { method: "DELETE" });

export const imageUrl = (room: Room) => (room.image_path ? `/uploads/${room.image_path}` : null);
