import { create } from "zustand";

type Toast = { id: number; text: string; kind: "success" | "error" };

export const useToasts = create<{ toasts: Toast[] }>(() => ({ toasts: [] }));

let nextId = 1;

// Short message in the corner, e.g. toast("Room created").
export function toast(text: string, kind: Toast["kind"] = "success") {
    const id = nextId++;
    useToasts.setState((s) => ({ toasts: [...s.toasts, { id, text, kind }] }));
    setTimeout(() => useToasts.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500);
}
