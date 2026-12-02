import { useState } from "react";
import { ImageOff } from "lucide-react";
import { imageUrl } from "../api";
import type { Room } from "../schemas";

export function RoomImage({ room, className }: { room: Room; className: string }) {
    const url = imageUrl(room);
    const [failed, setFailed] = useState<string | null>(null); // url that failed to load
    if (url && failed !== url) return <img src={url} alt="" onError={() => setFailed(url)} className={`${className} object-cover`} />;
    return (
        <div className={`${className} flex items-center justify-center bg-zinc-100 text-zinc-400`} aria-label="No image">
            <ImageOff className="size-5" />
        </div>
    );
}

export function StatusBadge({ status }: { status: Room["status"] }) {
    return status === "open" ? (
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">Open</span>
    ) : (
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">Closed</span>
    );
}
