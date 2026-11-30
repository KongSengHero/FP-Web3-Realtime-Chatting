import { Link } from "react-router-dom";
import { ui } from "@/components/ui";
import { EmptyState } from "@/components/Feedback";
import { errorText, useLoad } from "@/lib/api";
import { listRooms } from "../api";
import { RoomImage, StatusBadge } from "./RoomBits";

// Rooms the logged-in user owns.
export function MyRooms() {
    const { data: rooms, error } = useLoad(() => listRooms({ mine: true }), "mine");

    return (
        <section className={ui.card}>
            <h2 className="border-b border-zinc-200 px-5 py-3 text-sm font-semibold">My rooms</h2>
            {error ? (
                <EmptyState title="Could not load your rooms">{errorText(error)}</EmptyState>
            ) : !rooms ? (
                <EmptyState title="Loading..." />
            ) : rooms.length === 0 ? (
                <EmptyState title="You have not created any rooms yet">Use “New room” on the Chat page.</EmptyState>
            ) : (
                <ul className="divide-y divide-zinc-100">
                    {rooms.map((room) => (
                        <li key={room.id}>
                            <Link to={`/rooms/${room.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50">
                                <RoomImage room={room} className="size-9 shrink-0 rounded-lg" />
                                <span className="flex-1 truncate text-sm font-medium">{room.title}</span>
                                <span className="text-xs text-zinc-500">{room.category.name}</span>
                                <StatusBadge status={room.status} />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
