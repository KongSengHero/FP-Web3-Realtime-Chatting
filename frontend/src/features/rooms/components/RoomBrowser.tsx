import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { ui } from "@/components/ui";
import { EmptyState } from "@/components/Feedback";
import { errorText, useLoad } from "@/lib/api";
import { listCategories, listRooms } from "../api";
import type { Room } from "../schemas";
import { RoomForm } from "./RoomForm";
import { RoomImage, StatusBadge } from "./RoomBits";

type Props = { selectedId?: string; refreshKey: number; onCreated: (room: Room) => void };

// Searchable, filterable room list with a "New room" button.
export function RoomBrowser({ selectedId, refreshKey, onCreated }: Props) {
    const [text, setText] = useState("");
    const [q, setQ] = useState(""); // `text` after the user stops typing
    const [category, setCategory] = useState(0);
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setQ(text.trim()), 300);
        return () => clearTimeout(timer);
    }, [text]);

    const categories = useLoad(listCategories, "categories");
    const rooms = useLoad(() => listRooms({ q, category }), `${q}|${category}|${refreshKey}`);
    const filtered = Boolean(q || category);

    return (
        <div className="flex h-full flex-col">
            <div className="flex flex-col gap-2 border-b border-zinc-200 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-base font-semibold">Rooms</h1>
                    <button onClick={() => setCreating(true)} className={ui.btnPrimary}>
                        <Plus className="size-4" /> New room
                    </button>
                </div>
                <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                    <input
                        type="search"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Search by title"
                        aria-label="Search rooms by title"
                        maxLength={50}
                        className={`${ui.input} pl-9`}
                    />
                </div>
                <select value={category} onChange={(e) => setCategory(Number(e.target.value))} aria-label="Filter by category" className={ui.input}>
                    <option value={0}>All categories</option>
                    {categories.data?.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex-1 overflow-y-auto">
                {rooms.error ? (
                    <EmptyState title="Could not load rooms">{errorText(rooms.error)}</EmptyState>
                ) : !rooms.data ? (
                    <EmptyState title="Loading rooms..." />
                ) : rooms.data.length === 0 ? (
                    <EmptyState title={filtered ? "No rooms match your search" : "No rooms yet"}>
                        {filtered ? "Try another word or category." : "Create the first one!"}
                    </EmptyState>
                ) : (
                    <ul className={`divide-y divide-zinc-100 ${rooms.loading ? "opacity-60" : ""}`}>
                        {rooms.data.map((room) => (
                            <li key={room.id}>
                                <Link
                                    to={`/rooms/${room.id}`}
                                    aria-current={room.id === selectedId ? "page" : undefined}
                                    className={`flex gap-3 px-4 py-3 hover:bg-zinc-50 ${room.id === selectedId ? "bg-zinc-100 hover:bg-zinc-100" : ""}`}
                                >
                                    <RoomImage room={room} className="size-11 shrink-0 rounded-lg" />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-medium">{room.title}</span>
                                            <StatusBadge status={room.status} />
                                        </div>
                                        <p className="truncate text-xs text-zinc-500">
                                            {room.category.name} · {room.owner.username}
                                        </p>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {creating && (
                <RoomForm
                    onClose={() => setCreating(false)}
                    onSaved={(room) => {
                        setCreating(false);
                        onCreated(room);
                    }}
                />
            )}
        </div>
    );
}
