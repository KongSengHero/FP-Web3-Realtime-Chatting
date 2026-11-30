import * as z from "zod";
import { api, messageReply } from "@/lib/api";
import { accountSchema } from "@/lib/schemas";

const authReply = z.object({ user: accountSchema, message: z.string().optional() });

export type Credentials = { username: string; password: string };

export const fetchMe = () => api("/auth/me", authReply);
export const login = (body: Credentials) => api("/auth/login", authReply, { method: "POST", body });
export const register = (body: Credentials) => api("/auth/register", authReply, { method: "POST", body });
export const logout = () => api("/auth/logout", messageReply, { method: "POST" });
