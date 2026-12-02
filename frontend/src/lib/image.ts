const MAX_SIDE = 1600; // px, longest side after resizing
const MAX_INPUT_BYTES = 25 * 1024 * 1024; // refuse huge files before decoding them in memory

// Shrinks a picked photo and re-encodes it as WebP, so high-res photos stay under the server's 2 MB limit. Used for room images and avatars.
export async function toUploadImage(file: File): Promise<File> {
    if (file.size > MAX_INPUT_BYTES) throw new Error("Image must be 25 MB or smaller");
    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error("Your browser can't read this image. Try a JPEG, PNG, WebP or GIF.");
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const encode = (type: string, quality: number) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));
    let blob = await encode("image/webp", 0.82);
    // Browsers that can't encode WebP (older Safari) return PNG instead; JPEG is much smaller.
    if (blob?.type !== "image/webp") blob = await encode("image/jpeg", 0.85);
    if (!blob) throw new Error("Couldn't process this image");
    return new File([blob], blob.type === "image/webp" ? "image.webp" : "image.jpg", { type: blob.type });
}
