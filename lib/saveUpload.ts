import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { del, put } from "@vercel/blob";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

function blobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export class UploadError extends Error {}

/**
 * Saves an uploaded image. On Vercel (BLOB_READ_WRITE_TOKEN set) it goes to Vercel Blob
 * storage and returns the blob's public URL; locally it falls back to public/<subdir>/
 * on disk and returns a root-relative path.
 */
export async function saveUploadedImage(file: File, subdir: string): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new UploadError("Only JPG, PNG, WEBP, or AVIF images are allowed.");
  }
  if (file.size > MAX_SIZE) {
    throw new UploadError("Image is too large (max 10MB).");
  }

  const ext = EXT_BY_TYPE[file.type];
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;

  if (blobEnabled()) {
    const blob = await put(`${subdir}/${filename}`, file, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type,
    });
    return blob.url;
  }

  const dir = path.join(process.cwd(), "public", subdir);
  fs.mkdirSync(dir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(dir, filename), buffer);

  return `/${subdir}/${filename}`.replace(/\/+/g, "/");
}

/** Deletes a previously saved image, from Blob storage or the local public/ folder. */
export async function deletePublicImage(src: string): Promise<void> {
  if (/^https?:\/\//.test(src)) {
    try {
      await del(src);
    } catch {
      // best-effort cleanup only
    }
    return;
  }

  try {
    const filePath = path.join(process.cwd(), "public", src.replace(/^\//, ""));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // best-effort cleanup only
  }
}
