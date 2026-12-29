import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { requireAdmin } from "@/lib/requireAdmin";
import { getContent, saveContent, type PortfolioImage } from "@/lib/content";
import { categories, type CategoryId } from "@/lib/categories";
import { saveUploadedImage, deletePublicImage, UploadError } from "@/lib/saveUpload";

const CATEGORY_IDS = new Set(categories.map((c) => c.id));

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const contentType = request.headers.get("content-type") || "";
  let src: string;
  let category: unknown;
  let altRaw: unknown;
  let featured: boolean;

  if (contentType.includes("application/json")) {
    // Reusing a photo already in the Media Library — no upload needed.
    const body = await request.json();
    if (typeof body.src !== "string" || !body.src) {
      return NextResponse.json({ error: "Missing src" }, { status: 400 });
    }
    src = body.src;
    category = body.category;
    altRaw = body.alt;
    featured = Boolean(body.featured);
  } else {
    const form = await request.formData();
    const file = form.get("file");
    category = form.get("category");
    altRaw = form.get("alt");
    featured = form.get("featured") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    try {
      src = await saveUploadedImage(file, "images/portfolio");
    } catch (err) {
      if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
      throw err;
    }
  }

  if (typeof category !== "string" || !CATEGORY_IDS.has(category as CategoryId)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }

  const content = await getContent();
  const newImage: PortfolioImage = {
    id: crypto.randomUUID(),
    src,
    alt: typeof altRaw === "string" && altRaw.trim() ? altRaw.trim() : `${category} photo`,
    category: category as CategoryId,
    featured,
  };
  content.portfolioImages.push(newImage);
  await saveContent(content);

  return NextResponse.json(newImage);
}

export async function PATCH(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const updates = await request.json();
  const { id, ...fields } = updates;
  if (typeof id !== "string") {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const content = await getContent();
  const index = content.portfolioImages.findIndex((img) => img.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  content.portfolioImages[index] = { ...content.portfolioImages[index], ...fields };
  await saveContent(content);

  return NextResponse.json(content.portfolioImages[index]);
}

export async function DELETE(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const content = await getContent();
  const index = content.portfolioImages.findIndex((img) => img.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [removed] = content.portfolioImages.splice(index, 1);
  await saveContent(content);
  await deletePublicImage(removed.src);

  return NextResponse.json({ ok: true });
}
