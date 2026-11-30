import * as z from "zod";
import { api, messageReply } from "@/lib/api";
import { accountSchema } from "@/lib/schemas";

export const changeUsername = (username: string) =>
    api("/auth/me", z.object({ user: accountSchema, message: z.string() }), { method: "PATCH", body: { username } });

export const changePassword = (currentPassword: string, newPassword: string) =>
    api("/auth/me/password", messageReply, { method: "POST", body: { currentPassword, newPassword } });
