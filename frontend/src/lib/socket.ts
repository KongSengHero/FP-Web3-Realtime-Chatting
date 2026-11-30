import { useSyncExternalStore } from "react";
import { io } from "socket.io-client";

// Same origin as the page, so the browser sends the session cookie. The app connects it after login.
export const socket = io({ autoConnect: false });

function subscribe(onChange: () => void) {
    socket.on("connect", onChange);
    socket.on("disconnect", onChange);
    return () => {
        socket.off("connect", onChange);
        socket.off("disconnect", onChange);
    };
}

export function useSocketConnected() {
    return useSyncExternalStore(subscribe, () => socket.connected);
}

export type Ack = { ok: true } | { ok: false; error: string };

export async function emitWithAck(event: string, payload: unknown): Promise<Ack> {
    try {
        return await socket.timeout(5000).emitWithAck(event, payload);
    } catch {
        return { ok: false, error: "Server did not respond" };
    }
}
