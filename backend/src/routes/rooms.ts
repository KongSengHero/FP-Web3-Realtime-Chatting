import { Router } from "express";
import { check, db, ROOM_FIELDS, USER_FIELDS } from "../db.ts";
import { escapeLike, HttpError, parse, requireAuth } from "../http.ts";
import { idParamSchema, roomInputSchema, roomQuerySchema } from "../schemas.ts";
import { announceRoomsChanged } from "../chat.ts";
import { deleteImage, imageUpload, saveImage } from "../uploads.ts";

export const roomsRouter = Router();
roomsRouter.use(requireAuth);

async function findRoom(id: string) {
    const { data, error } = await db.from("rooms").select(ROOM_FIELDS).eq("id", id).maybeSingle();
    check(error);
    if (!data) throw new HttpError(404, "Room not found. It may have been deleted.");
    return data;
}

// Ownership is checked here on the server; hiding buttons in the UI is only cosmetic.
async function findOwnRoom(id: string, userId: string) {
    const room = await findRoom(id);
    if (room.owner_id !== userId) throw new HttpError(403, "Only the room owner can do that");
    return room;
}

async function assertCategoryExists(categoryId: number) {
    const { data, error } = await db.from("categories").select("id").eq("id", categoryId).maybeSingle();
    check(error);
    if (!data) throw new HttpError(400, "That category does not exist");
}

roomsRouter.get("/categories", async (_req, res) => {
    const { data, error } = await db.from("categories").select("id, name").order("name");
    check(error);
    res.json({ categories: data });
});

// List with optional keyword (title) and category filter.
roomsRouter.get("/", async (req, res) => {
    const { q, category, mine } = parse(roomQuerySchema, req.query);
    let query = db.from("rooms").select(ROOM_FIELDS).order("created_at", { ascending: false }).limit(100);
    if (q) query = query.ilike("title", `%${escapeLike(q)}%`);
    if (category) query = query.eq("category_id", category);
    if (mine) query = query.eq("owner_id", req.session.userId!);
    const { data, error } = await query;
    check(error);
    res.json({ rooms: data });
});

roomsRouter.get("/:id", async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    res.json({ room: await findRoom(id) });
});

roomsRouter.post("/", imageUpload.single("image"), async (req, res) => {
    const input = parse(roomInputSchema, req.body);
    await assertCategoryExists(input.category_id);
    const image_path = req.file ? await saveImage(req.file) : null;

    const { data, error } = await db
        .from("rooms")
        .insert({
            title: input.title,
            description: input.description,
            category_id: input.category_id,
            status: input.status,
            image_path,
            owner_id: req.session.userId!,
        })
        .select(ROOM_FIELDS)
        .single();
    if (error) await deleteImage(image_path); // don't leave an orphan file
    check(error);
    announceRoomsChanged();
    res.status(201).json({ room: data, message: "Room created" });
});

roomsRouter.patch("/:id", imageUpload.single("image"), async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    const input = parse(roomInputSchema, req.body);
    const room = await findOwnRoom(id, req.session.userId!);
    await assertCategoryExists(input.category_id);

    const newImage = req.file ? await saveImage(req.file) : null;
    const keepOld = !newImage && input.remove_image !== "true";
    const image_path = keepOld ? room.image_path : newImage;

    const { data, error } = await db
        .from("rooms")
        .update({
            title: input.title,
            description: input.description,
            category_id: input.category_id,
            status: input.status,
            image_path,
            updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select(ROOM_FIELDS)
        .single();
    if (error) await deleteImage(newImage);
    check(error);
    if (!keepOld) await deleteImage(room.image_path);
    announceRoomsChanged();
    res.json({ room: data, message: "Room updated" });
});

roomsRouter.delete("/:id", async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    const room = await findOwnRoom(id, req.session.userId!);
    check((await db.from("rooms").delete().eq("id", id)).error); // messages are removed by ON DELETE CASCADE
    await deleteImage(room.image_path);
    announceRoomsChanged();
    res.json({ message: "Room deleted" });
});

// shortcut: latest 50 messages only, no paging; add a "before" cursor if rooms get long.
roomsRouter.get("/:id/messages", async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    await findRoom(id);
    const { data, error } = await db
        .from("messages")
        .select(`id, room_id, content, created_at, user:users(${USER_FIELDS})`)
        .eq("room_id", id)
        .order("created_at", { ascending: false })
        .limit(50);
    check(error);
    res.json({ messages: data!.reverse() });
});
