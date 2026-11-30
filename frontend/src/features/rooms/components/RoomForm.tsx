import { useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import { FormError } from "@/components/Feedback";
import { ui } from "@/components/ui";
import { errorText, useLoad } from "@/lib/api";
import { toast } from "@/lib/toast";
import { createRoom, listCategories, updateRoom } from "../api";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, ROOM_STATUSES, type Room } from "../schemas";
import { RoomImage } from "./RoomBits";

type Props = { room?: Room; onClose: () => void; onSaved: (room: Room) => void };

// Create a room, or edit one when `room` is given.
export function RoomForm({ room, onClose, onSaved }: Props) {
    const categories = useLoad(listCategories, "categories");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const image = form.get("image");
        if (image instanceof File && image.size === 0) form.delete("image"); // no file picked
        else if (image instanceof File) {
            // Quick check for a nicer message; the server checks again.
            if (!IMAGE_TYPES.includes(image.type)) return setError("Image must be a JPEG or PNG");
            if (image.size > MAX_IMAGE_BYTES) return setError("Image must be 2 MB or smaller");
        }
        form.set("remove_image", form.get("remove_image") ? "true" : "false");

        setBusy(true);
        setError(null);
        try {
            const res = room ? await updateRoom(room.id, form) : await createRoom(form);
            if (res.message) toast(res.message);
            onSaved(res.room);
        } catch (err) {
            setError(errorText(err));
            setBusy(false);
        }
    }

    return (
        <Modal title={room ? "Edit room" : "New room"} onClose={onClose}>
            {/* Wait for categories so the select's default value can be applied. */}
            {!categories.data ? (
                categories.error ? <FormError message={errorText(categories.error)} /> : <p className={ui.muted}>Loading...</p>
            ) : (
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <label className={ui.label}>
                    Title
                    <input name="title" required minLength={3} maxLength={80} defaultValue={room?.title} className={ui.input} autoFocus />
                </label>
                <label className={ui.label}>
                    Description
                    <textarea name="description" required maxLength={500} rows={3} defaultValue={room?.description} className={ui.input} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label className={ui.label}>
                        Category
                        <select name="category_id" required defaultValue={room?.category_id ?? ""} className={ui.input}>
                            <option value="" disabled>
                                Choose...
                            </option>
                            {categories.data.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={ui.label}>
                        Status
                        <select name="status" defaultValue={room?.status ?? "open"} className={ui.input}>
                            {ROOM_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s === "open" ? "Open (anyone can chat)" : "Closed (read only)"}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                <label className={ui.label}>
                    Image <span className="font-normal text-zinc-500">(optional, JPEG or PNG, max 2 MB)</span>
                    <input name="image" type="file" accept="image/jpeg,image/png" className={`${ui.input} file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-2 file:py-1 file:text-sm`} />
                </label>
                {room?.image_path && (
                    <div className="flex items-center gap-3">
                        <RoomImage room={room} className="size-12 rounded-lg" />
                        <label className="flex items-center gap-2 text-sm text-zinc-700">
                            <input name="remove_image" type="checkbox" className="size-4 accent-zinc-900" />
                            Remove current image
                        </label>
                    </div>
                )}
                <FormError message={error} />
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className={ui.btnSecondary}>
                        Cancel
                    </button>
                    <button disabled={busy} className={ui.btnPrimary}>
                        {busy ? "Saving..." : room ? "Save changes" : "Create room"}
                    </button>
                </div>
            </form>
            )}
        </Modal>
    );
}
