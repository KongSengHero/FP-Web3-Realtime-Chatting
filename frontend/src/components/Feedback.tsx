import type { ReactNode } from "react";
import { useToasts } from "@/lib/toast";

export function FormError({ message }: { message: string | null | undefined }) {
    if (!message) return null;
    return (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {message}
        </p>
    );
}

// Centered message for empty lists, missing records and load errors.
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
    return (
        <div className="flex flex-col items-center justify-center gap-1 p-8 text-center">
            <p className="text-sm font-medium text-zinc-700">{title}</p>
            {children && <div className="text-sm text-zinc-500">{children}</div>}
        </div>
    );
}

export function Toaster() {
    const toasts = useToasts((s) => s.toasts);
    return (
        <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    role={t.kind === "error" ? "alert" : "status"}
                    className={`rounded-lg px-4 py-2.5 text-sm shadow-lg ${t.kind === "error" ? "bg-red-600 text-white" : "bg-zinc-900 text-white"}`}
                >
                    {t.text}
                </div>
            ))}
        </div>
    );
}
