import { useEffect, useRef, useState, type FormEvent } from "react";
import { Lock, Send } from "lucide-react";
import { ui } from "@/components/ui";
import { Avatar } from "@/components/Avatar";
import { EmptyState, FormError } from "@/components/Feedback";
import { errorText, useLoad } from "@/lib/api";
import { emitWithAck, socket, useSocketConnected } from "@/lib/socket";
import { chatMessageSchema, fetchMessages, type ChatMessage } from "../api";

type Props = { roomId: string; isOpen: boolean; currentUserId: string };

export function ChatBox({ roomId, isOpen, currentUserId }: Props) {
    const connected = useSocketConnected();
    // Reload history after a reconnect, in case messages were missed meanwhile.
    const history = useLoad(() => fetchMessages(roomId), `${roomId}|${connected}`);
    const [live, setLive] = useState<ChatMessage[]>([]);

    // Join the socket room and collect new messages.
    useEffect(() => {
        const onMessage = (raw: unknown) => {
            const parsed = chatMessageSchema.safeParse(raw);
            if (parsed.success) setLive((list) => [...list, parsed.data]);
        };
        socket.on("message:new", onMessage);
        if (connected) void emitWithAck("room:join", { roomId });
        return () => {
            socket.off("message:new", onMessage);
            socket.emit("room:leave");
        };
    }, [roomId, connected]);

    // History + live messages for this room, without duplicates, oldest first.
    const byId = new Map<string, ChatMessage>();
    for (const m of [...(history.data ?? []), ...live]) if (m.room_id === roomId) byId.set(m.id, m);
    const messages = [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));

    const listRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    }, [messages.length]);

    return (
        <div className="flex h-full flex-col">
            <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4">
                {history.error ? (
                    <EmptyState title="Could not load messages">{errorText(history.error)}</EmptyState>
                ) : !history.data ? (
                    <EmptyState title="Loading messages..." />
                ) : messages.length === 0 ? (
                    <EmptyState title="No messages yet">{isOpen ? "Say hello!" : "This room is closed."}</EmptyState>
                ) : (
                    <ul className="flex flex-col gap-3">
                        {messages.map((m) => {
                            const mine = m.user.id === currentUserId;
                            return (
                                <li key={m.id} className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                                    <Avatar username={m.user.username} className="size-8 text-xs" />
                                    <div className={`flex min-w-0 max-w-[75%] flex-col ${mine ? "items-end" : "items-start"}`}>
                                        <span className="mb-0.5 text-xs text-zinc-400">
                                            {mine ? "You" : m.user.username} ·{" "}
                                            {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                        </span>
                                        <p
                                            className={`max-w-full whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm ${
                                                mine ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-900"
                                            }`}
                                        >
                                            {m.content}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            {isOpen ? (
                <Composer roomId={roomId} connected={connected} />
            ) : (
                <p className="flex items-center justify-center gap-2 border-t border-zinc-200 p-4 text-sm text-zinc-500">
                    <Lock className="size-4" /> This room is closed. Messages are read only.
                </p>
            )}
        </div>
    );
}

function Composer({ roomId, connected }: { roomId: string; connected: boolean }) {
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        if (!text.trim()) return;
        setSending(true);
        setError(null);
        const res = await emitWithAck("message:send", { roomId, content: text });
        setSending(false);
        if (res.ok) setText("");
        else setError(res.error);
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-2 border-t border-zinc-200 p-4">
            {!connected && <p role="status" className="text-xs text-amber-600">Connecting to chat...</p>}
            <FormError message={error} />
            <div className="flex gap-2">
                <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={1000}
                    aria-label="Message"
                    placeholder="Write a message"
                    className={ui.input}
                />
                <button disabled={!connected || sending || !text.trim()} className={ui.btnPrimary} aria-label="Send">
                    <Send className="size-4" />
                </button>
            </div>
        </form>
    );
}
