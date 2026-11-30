import { Router } from "express";
import { check, db, isUniqueViolation, USER_FIELDS } from "../db.ts";
import { escapeLike, HttpError, parse, requireAuth } from "../http.ts";
import { friendRequestSchema, idParamSchema, userSearchSchema } from "../schemas.ts";

export const friendsRouter = Router();
friendsRouter.use(requireAuth);

const FRIENDSHIP_FIELDS = `id, requester_id, addressee_id, status, created_at,
    requester:users!friendships_requester_id_fkey(${USER_FIELDS}),
    addressee:users!friendships_addressee_id_fkey(${USER_FIELDS})`;

async function findFriendship(id: string) {
    const { data, error } = await db.from("friendships").select("id, requester_id, addressee_id, status").eq("id", id).maybeSingle();
    check(error);
    if (!data) throw new HttpError(404, "Friend request not found");
    return data;
}

friendsRouter.get("/", async (req, res) => {
    const me = req.session.userId!; // uuid from our own session, not user input
    const { data, error } = await db
        .from("friendships")
        .select(FRIENDSHIP_FIELDS)
        .or(`requester_id.eq.${me},addressee_id.eq.${me}`)
        .order("created_at", { ascending: false });
    check(error);
    res.json({ friendships: data });
});

friendsRouter.get("/search", async (req, res) => {
    const { q } = parse(userSearchSchema, req.query);
    const { data, error } = await db
        .from("users")
        .select(USER_FIELDS)
        .ilike("username", `%${escapeLike(q)}%`)
        .neq("id", req.session.userId!)
        .order("username")
        .limit(10);
    check(error);
    res.json({ users: data });
});

friendsRouter.post("/", async (req, res) => {
    const { userId } = parse(friendRequestSchema, req.body);
    if (userId === req.session.userId) throw new HttpError(400, "You cannot add yourself");
    const { data: user, error: findError } = await db.from("users").select("id").eq("id", userId).maybeSingle();
    check(findError);
    if (!user) throw new HttpError(404, "User not found");

    const { error } = await db.from("friendships").insert({ requester_id: req.session.userId!, addressee_id: userId });
    if (isUniqueViolation(error)) throw new HttpError(409, "You already have a friend request with this user");
    check(error);
    res.status(201).json({ message: "Friend request sent" });
});

// Only the person who received the request can accept it.
friendsRouter.patch("/:id", async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    const friendship = await findFriendship(id);
    if (friendship.addressee_id !== req.session.userId || friendship.status !== "pending") {
        throw new HttpError(403, "You cannot accept this request");
    }
    check((await db.from("friendships").update({ status: "accepted" }).eq("id", id)).error);
    res.json({ message: "Friend request accepted" });
});

// Decline, cancel or unfriend: either person may remove it.
friendsRouter.delete("/:id", async (req, res) => {
    const { id } = parse(idParamSchema, req.params);
    const friendship = await findFriendship(id);
    if (![friendship.requester_id, friendship.addressee_id].includes(req.session.userId!)) {
        throw new HttpError(403, "You cannot change this friendship");
    }
    check((await db.from("friendships").delete().eq("id", id)).error);
    res.json({ message: "Removed" });
});
