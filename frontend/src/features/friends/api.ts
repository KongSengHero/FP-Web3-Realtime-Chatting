import * as z from "zod";
import { api, messageReply } from "@/lib/api";
import { userSchema } from "@/lib/schemas";

export const friendshipSchema = z.object({
    id: z.uuid(),
    requester_id: z.uuid(),
    addressee_id: z.uuid(),
    status: z.enum(["pending", "accepted"]),
    created_at: z.string(),
    requester: userSchema,
    addressee: userSchema,
});
export type Friendship = z.infer<typeof friendshipSchema>;

export const listFriendships = async () => (await api("/friends", z.object({ friendships: z.array(friendshipSchema) }))).friendships;

export const searchUsers = async (q: string) =>
    (await api(`/friends/search?q=${encodeURIComponent(q)}`, z.object({ users: z.array(userSchema) }))).users;

export const sendRequest = (userId: string) => api("/friends", messageReply, { method: "POST", body: { userId } });
export const acceptRequest = (id: string) => api(`/friends/${id}`, messageReply, { method: "PATCH" });
export const removeFriendship = (id: string) => api(`/friends/${id}`, messageReply, { method: "DELETE" });
