import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { ui } from "@/components/ui";
import { EmptyState } from "@/components/Feedback";
import { ApiError, errorText, useLoad } from "@/lib/api";
import { toast } from "@/lib/toast";
import { deleteRoom, getRoom } from "../api";
import type { Room } from "../schemas";
import { RoomForm } from "./RoomForm";
import { RoomImage, StatusBadge } from "./RoomBits";

type Props = {
    roomId: string;
    currentUserId: string;
    onChanged: () => void;
    onDeleted: () => void;
    children: (room: Room) => ReactNode; // the chat, supplied by the page
};

export function RoomDetail({ roomId, currentUserId, onChanged, onDeleted, children }: Props) {
    const { data: room, error, loading, reload } = useLoad(() => getRoom(roomId), roomId);
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);

    if (error) {
        const missing = error instanceof ApiError && (error.status === 404 || error.status === 400);
        return (
            <EmptyState title={missing ? "Room not found" : "Could not load this room"}>
                <p>{missing ? "It may have been deleted, or the link is wrong." : errorText(error)}</p>
                <Link to="/" className="mt-3 inline-block font-medium text-zinc-900 underline-offset-4 hover:underline">
                    Back to all rooms
                </Link>
            </EmptyState>
        );
    }
    if (!room || (loading && room.id !== roomId)) return <EmptyState title="Loading room..." />;

    const isOwner = room.owner_id === currentUserId;

    async function onDelete() {
        if (!room || !confirm(`Delete "${room.title}"? All its messages will be deleted too. This cannot be undone.`)) return;
        setDeleting(true);
        try {
            toast((await deleteRoom(room.id)).message);
            onDeleted();
        } catch (err) {
            toast(errorText(err), "error");
            setDeleting(false);
        }
    }

    return (
        <div className="flex h-full min-h-0 flex-col">
            <header className="flex gap-4 border-b border-zinc-200 p-4">
                <Link to="/" aria-label="Back to rooms" className={`${ui.btnGhost} self-start px-2 md:hidden`}>
                    <ArrowLeft className="size-4" />
                </Link>
                <RoomImage room={room} className="size-20 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">{room.title}</h2>
                        <StatusBadge status={room.status} />
                        <span className="rounded-full border border-zinc-200 px-2 py-0.5 text-xs text-zinc-600">{room.category.name}</span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-600">{room.description}</p>
                    <p className="mt-1 text-xs text-zinc-400">
                        Created by {room.owner.username} on {new Date(room.created_at).toLocaleDateString()}
                    </p>
                </div>
                {isOwner && (
                    <div className="flex shrink-0 items-start gap-2">
                        <button onClick={() => setEditing(true)} className={ui.btnSecondary}>
                            <Pencil className="size-4" /> Edit
                        </button>
                        <button onClick={() => void onDelete()} disabled={deleting} className={ui.btnDanger}>
                            <Trash2 className="size-4" /> {deleting ? "Deleting..." : "Delete"}
                        </button>
                    </div>
                )}
            </header>

            <div className="min-h-0 flex-1">{children(room)}</div>

            {editing && (
                <RoomForm
                    room={room}
                    onClose={() => setEditing(false)}
                    onSaved={() => {
                        setEditing(false);
                        reload();
                        onChanged();
                    }}
                />
            )}
        </div>
    );
}
