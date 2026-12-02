import { Router, type Request } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { check, db, isUniqueViolation } from "../db.ts";
import { escapeLike, HttpError, parse, requireAuth } from "../http.ts";
import { changePasswordSchema, changeUsernameSchema, loginSchema, registerSchema } from "../schemas.ts";
import { deleteImage, imageUpload, saveImage } from "../uploads.ts";

export const authRouter = Router();

const BCRYPT_ROUNDS = 10;
// Compared against when the username does not exist, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

// Brute-force guard: 10 login/register tries per 15 minutes per IP.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { error: "Too many attempts. Try again in 15 minutes." },
});

const PUBLIC_USER = "id, username, avatar_path, created_at";

// New session id on login, so an old cookie cannot be reused (session fixation).
function startSession(req: Request, userId: string) {
    return new Promise<void>((resolve, reject) =>
        req.session.regenerate((err) => {
            if (err) return reject(err);
            req.session.userId = userId;
            resolve();
        }),
    );
}

authRouter.post("/register", authLimiter, async (req, res) => {
    const { username, password } = parse(registerSchema, req.body);
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const { data, error } = await db.from("users").insert({ username, password_hash }).select(PUBLIC_USER).single();
    if (isUniqueViolation(error)) throw new HttpError(409, "That username is already taken");
    check(error);
    await startSession(req, data!.id);
    res.status(201).json({ user: data, message: "Account created. Welcome!" });
});

authRouter.post("/login", authLimiter, async (req, res) => {
    const { username, password } = parse(loginSchema, req.body);
    const { data: user, error } = await db
        .from("users")
        .select(`${PUBLIC_USER}, password_hash`)
        .ilike("username", escapeLike(username))
        .maybeSingle();
    check(error);
    const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, "Wrong username or password");

    await startSession(req, user.id);
    const { password_hash: _hidden, ...publicUser } = user;
    res.json({ user: publicUser, message: `Welcome back, ${user.username}!` });
});

authRouter.post("/logout", (req, res, next) => {
    req.session.destroy((err) => {
        if (err) return next(err);
        res.clearCookie("sid");
        res.json({ message: "Logged out" });
    });
});

authRouter.get("/me", requireAuth, async (req, res) => {
    const { data, error } = await db.from("users").select(PUBLIC_USER).eq("id", req.session.userId!).maybeSingle();
    check(error);
    if (!data) throw new HttpError(401, "Please log in first"); // account was deleted
    res.json({ user: data });
});

authRouter.patch("/me", requireAuth, async (req, res) => {
    const { username } = parse(changeUsernameSchema, req.body);
    const { data, error } = await db.from("users").update({ username }).eq("id", req.session.userId!).select(PUBLIC_USER).single();
    if (isUniqueViolation(error)) throw new HttpError(409, "That username is already taken");
    check(error);
    res.json({ user: data, message: "Username updated" });
});

// Replace (with an image) or remove (without one) the profile picture.
authRouter.post("/me/avatar", requireAuth, imageUpload.single("image"), async (req, res) => {
    const userId = req.session.userId!;
    const { data: old, error: readError } = await db.from("users").select("avatar_path").eq("id", userId).single();
    check(readError);
    const avatar_path = req.file ? await saveImage(req.file) : null;
    const { data, error } = await db.from("users").update({ avatar_path }).eq("id", userId).select(PUBLIC_USER).single();
    if (error) await deleteImage(avatar_path); // don't leave an orphan file
    check(error);
    await deleteImage(old!.avatar_path);
    res.json({ user: data, message: avatar_path ? "Profile picture updated" : "Profile picture removed" });
});

authRouter.post("/me/password", requireAuth, authLimiter, async (req, res) => {
    const { currentPassword, newPassword } = parse(changePasswordSchema, req.body);
    const { data: user, error } = await db.from("users").select("password_hash").eq("id", req.session.userId!).single();
    check(error);
    if (!(await bcrypt.compare(currentPassword, user!.password_hash))) throw new HttpError(400, "Current password is wrong");

    const password_hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    check((await db.from("users").update({ password_hash }).eq("id", req.session.userId!)).error);
    res.json({ message: "Password changed" });
});
