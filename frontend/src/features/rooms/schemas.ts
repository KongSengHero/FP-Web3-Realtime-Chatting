import * as z from "zod";
import { userSchema } from "@/lib/schemas";

export const ROOM_STATUSES = ["open", "closed"] as const;
export type RoomStatus = (typeof ROOM_STATUSES)[number];

export const categorySchema = z.object({ id: z.number().int(), name: z.string() });
export type Category = z.infer<typeof categorySchema>;

export const roomSchema = z.object({
    id: z.uuid(),
    title: z.string(),
    description: z.string(),
    status: z.enum(ROOM_STATUSES),
    image_path: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
    owner_id: z.uuid(),
    category_id: z.number().int(),
    category: categorySchema,
    owner: userSchema,
});
export type Room = z.infer<typeof roomSchema>;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png"];
