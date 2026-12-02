import * as z from "zod";
import { api, messageReply } from "@/lib/api";
import { accountSchema } from "@/lib/schemas";

const accountReply = z.object({ user: accountSchema, message: z.string() });

export const changeUsername = (username: string) => api("/auth/me", accountReply, { method: "PATCH", body: { username } });

// No file = remove the current picture.
export function setAvatar(image: File | null) {
    const form = new FormData();
    if (image) form.set("image", image);
    return api("/auth/me/avatar", accountReply, { method: "POST", body: form });
}

export const changePassword = (currentPassword: string, newPassword: string) =>
    api("/auth/me/password", messageReply, { method: "POST", body: { currentPassword, newPassword } });
