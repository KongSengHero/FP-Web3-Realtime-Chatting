import { randomUUID } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { db } from "./db.ts";
import { HttpError } from "./http.ts";

// Files live in a private Supabase Storage bucket (Render's disk is wiped on every restart).
// The browser still only talks to Express: GET /uploads/:name streams the file from the bucket.
const BUCKET = "uploads";
const bucket = () => db.storage.from(BUCKET);

// Creates the bucket on first start; "already exists" is the normal case after that.
const created = await db.storage.createBucket(BUCKET, { public: false });
if (created.error && !/already exists/i.test(created.error.message)) {
    console.error(`Could not create storage bucket "${BUCKET}": ${created.error.message}`);
}

// The frontend converts photos to WebP (JPEG on browsers that can't encode WebP).
const ALLOWED_TYPES = ["image/webp", "image/jpeg", "image/png"];
const CONTENT_TYPES = { ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" } as const;

// Kept in memory (max 2 MB) so the real file content can be checked before saving.
export const imageUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true);
        else cb(new HttpError(400, "Image must be a WebP, JPEG or PNG"));
    },
});

// The browser's file type can be faked, so look at the first bytes too.
function detectExtension(bytes: Buffer): keyof typeof CONTENT_TYPES | null {
    if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return ".webp";
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return ".jpg";
    if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ".png";
    return null;
}

// Saves under a server-generated name; returns that name.
export async function saveImage(file: Express.Multer.File): Promise<string> {
    const ext = detectExtension(file.buffer);
    if (!ext) throw new HttpError(400, "Image must be a WebP, JPEG or PNG");
    const name = randomUUID() + ext;
    const { error } = await bucket().upload(name, file.buffer, { contentType: CONTENT_TYPES[ext] });
    if (error) throw new Error(`Storage error: ${error.message}`);
    return name;
}

export async function deleteImage(name: string | null) {
    if (!name) return;
    const { error } = await bucket().remove([name]);
    if (error) console.error(`Could not delete image ${name}: ${error.message}`); // the row change already happened
}

// Only names saveImage could have made, so no other path can be requested.
const NAME = /^[0-9a-f-]{36}\.(webp|jpg|png)$/;

export const uploadsRouter = Router();
uploadsRouter.get("/:name", async (req, res) => {
    const { name } = req.params;
    if (!NAME.test(name)) throw new HttpError(404, "Not found");
    const { data, error } = await bucket().download(name);
    if (error || !data) throw new HttpError(404, "Not found");
    res.set("Cache-Control", "public, max-age=31536000, immutable"); // names are never reused
    res.type(name.slice(name.lastIndexOf(".")));
    res.send(Buffer.from(await data.arrayBuffer()));
});
