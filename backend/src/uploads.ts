import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { rm, writeFile } from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { HttpError } from "./http.ts";

export const UPLOAD_DIR = path.resolve(import.meta.dirname, "../uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

// The frontend converts photos to WebP (JPEG on browsers that can't encode WebP).
const ALLOWED_TYPES = ["image/webp", "image/jpeg", "image/png"];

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
function detectExtension(bytes: Buffer): ".webp" | ".jpg" | ".png" | null {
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
    await writeFile(path.join(UPLOAD_DIR, name), file.buffer);
    return name;
}

export async function deleteImage(name: string | null) {
    if (!name) return;
    await rm(path.join(UPLOAD_DIR, path.basename(name)), { force: true });
}
