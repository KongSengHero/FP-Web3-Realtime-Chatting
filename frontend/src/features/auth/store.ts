import { create } from "zustand";
import type { Account } from "@/lib/schemas";
import { toast } from "@/lib/toast";
import { fetchMe, logout } from "./api";

type AuthState = {
    status: "loading" | "guest" | "authed";
    user: Account | null;
    init: () => Promise<void>;
    setUser: (user: Account) => void;
    logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
    status: "loading",
    user: null,

    // Ask the server whether the session cookie is still logged in.
    init: async () => {
        try {
            const { user } = await fetchMe();
            set({ status: "authed", user });
        } catch {
            set({ status: "guest", user: null });
        }
    },
    setUser: (user) => set({ status: "authed", user }),
    logout: async () => {
        try {
            const { message } = await logout();
            toast(message);
        } finally {
            set({ status: "guest", user: null });
        }
    },
}));
