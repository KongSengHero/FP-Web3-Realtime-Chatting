import { useEffect, useState } from "react";
import * as z from "zod";

export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

type Options = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown };

// Calls the Express API (same origin, session cookie) and validates the JSON reply.
export async function api<S extends z.ZodType>(path: string, schema: S, { method = "GET", body }: Options = {}): Promise<z.output<S>> {
    const isForm = body instanceof FormData;
    let res: Response;
    try {
        res = await fetch(`/api${path}`, {
            method,
            headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
            body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new ApiError("Cannot reach the server. Is the backend running?", 0);
    }

    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
        const message = (data as { error?: string } | null)?.error ?? `Request failed (${res.status})`;
        throw new ApiError(message, res.status);
    }
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
        console.error(`Unexpected reply from ${path}:`, z.prettifyError(parsed.error));
        throw new ApiError("Unexpected reply from the server", res.status);
    }
    return parsed.data;
}

// Most write endpoints reply { message }.
export const messageReply = z.object({ message: z.string() });

export const errorText = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

// Load data whenever `key` changes; `reload()` fetches again.
export function useLoad<T>(load: () => Promise<T>, key: string) {
    const [tick, setTick] = useState(0);
    const fullKey = `${key}#${tick}`;
    const [state, setState] = useState<{ key: string; data?: T; error?: unknown }>({ key: "" });

    useEffect(() => {
        let current = true;
        load().then(
            (data) => {
                if (current) setState({ key: fullKey, data });
            },
            (error: unknown) => {
                if (current) setState({ key: fullKey, error });
            },
        );
        return () => {
            current = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch only when the key changes
    }, [fullKey]);

    const fresh = state.key === fullKey;
    return {
        data: state.data, // last loaded value, kept while a new load runs
        error: fresh ? state.error : undefined,
        loading: !fresh,
        reload: () => setTick((t) => t + 1),
    };
}
