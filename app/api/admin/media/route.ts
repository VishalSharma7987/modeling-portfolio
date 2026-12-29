import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { list } from "@vercel/blob";
import { requireAdmin } from "@/lib/requireAdmin";
import { getContent } from "@/lib/content";
import { deletePublicImage } from "@/lib/saveUpload";

function blobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

interface MediaItem {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
  inUse: boolean;
}

async function usedUrls(): Promise<Set<string>> {
  const content = await getContent();
  return new Set([
    content.profile.heroImage,
    content.profile.aboutImage,
    ...content.portfolioImages.map((img) => img.src),
  ]);
}

async function listLocal(used: Set<string>): Promise<MediaItem[]> {
  const root = path.join(process.cwd(), "public", "images");
  const items: MediaItem[] = [];

  function walk(dir: string, prefix: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = `${prefix}${entry.name}`;
      if (entry.isDirectory()) {
        walk(full, `${rel}/`);
      } else {
        const stat = fs.statSync(full);
        const url = `/images/${rel}`;
        items.push({ url, pathname: `images/${rel}`, size: stat.size, uploadedAt: stat.mtime.toISOString(), inUse: used.has(url) });
      }
    }
  }
  walk(root, "");
  return items;
}

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const used = await usedUrls();

  let items: MediaItem[];
  if (blobEnabled()) {
    const { blobs } = await list({ prefix: "images/" });
    items = blobs.map((b) => ({
      url: b.url,
      pathname: b.pathname,
      size: b.size,
      uploadedAt: b.uploadedAt instanceof Date ? b.uploadedAt.toISOString() : String(b.uploadedAt),
      inUse: used.has(b.url),
    }));
  } else {
    items = await listLocal(used);
  }

  items.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  return NextResponse.json({ items });
}

export async function DELETE(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const url = request.nextUrl.searchParams.get("url");
  if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });

  const used = await usedUrls();
  if (used.has(url)) {
    return NextResponse.json(
      { error: "This photo is currently used on your site. Remove or replace it there first." },
      { status: 409 },
    );
  }

  await deletePublicImage(url);
  return NextResponse.json({ ok: true });
}
