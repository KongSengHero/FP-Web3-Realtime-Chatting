import { createServer } from "node:http";
import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import { Server } from "socket.io";
import { env } from "./env.ts";
import { errorHandler, HttpError } from "./http.ts";
import { UPLOAD_DIR } from "./uploads.ts";
import { authRouter } from "./routes/auth.ts";
import { roomsRouter } from "./routes/rooms.ts";
import { friendsRouter } from "./routes/friends.ts";
import { setupChat } from "./chat.ts";

const app = express();
const isProd = env.NODE_ENV === "production";
if (isProd) app.set("trust proxy", 1); // behind Render/other proxy: needed for secure cookies and per-IP limits

// shortcut: default in-memory session store, so logins reset when the server restarts and it only works on one server.
const sessionMiddleware = session({
    name: "sid",
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", secure: isProd, maxAge: 7 * 24 * 60 * 60 * 1000 },
});

app.use(express.json({ limit: "10kb" }));
app.use(sessionMiddleware);

// General guard against hammering the API: 300 requests per 15 minutes per IP.
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, message: { error: "Too many requests. Slow down a little." } }));

app.use("/api/auth", authRouter);
app.use("/api/rooms", roomsRouter);
app.use("/api/friends", friendsRouter);
app.use("/api", () => {
    throw new HttpError(404, "Not found");
});
app.use("/uploads", express.static(UPLOAD_DIR));

// Serve the built frontend (same origin, so the session cookie needs no CORS). In dev, Vite serves it instead.
const WEB_DIR = path.resolve(import.meta.dirname, "../../frontend/dist");
if (existsSync(WEB_DIR)) {
    app.use(express.static(WEB_DIR));
    app.get("/{*splat}", (_req, res) => res.sendFile(path.join(WEB_DIR, "index.html"))); // client-side routes
}
app.use(errorHandler);

const httpServer = createServer(app);
const io = new Server(httpServer);
io.engine.use(sessionMiddleware); // sockets share the login cookie
setupChat(io);

httpServer.listen(env.PORT, () => {
    console.log(`Server on http://localhost:${env.PORT}`);
});
