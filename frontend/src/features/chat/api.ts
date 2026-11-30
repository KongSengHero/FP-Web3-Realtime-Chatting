import * as z from "zod";
import { api } from "@/lib/api";
import { userSchema } from "@/lib/schemas";

export const chatMessageSchema = z.object({
    id: z.uuid(),
    room_id: z.uuid(),
    content: z.string(),
    created_at: z.string(),
    user: userSchema,
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const fetchMessages = async (roomId: string) =>
    (await api(`/rooms/${roomId}/messages`, z.object({ messages: z.array(chatMessageSchema) }))).messages;
