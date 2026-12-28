import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { getContent, saveContent } from "@/lib/content";
import { saveUploadedImage, UploadError } from "@/lib/saveUpload";

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const form = await request.formData();
  const file = form.get("file");
  const which = form.get("which");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (which !== "hero" && which !== "about") {
    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  }

  let src: string;
  try {
    src = await saveUploadedImage(file, "images");
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
    throw err;
  }

  const content = await getContent();
  if (which === "hero") content.profile.heroImage = src;
  else content.profile.aboutImage = src;
  await saveContent(content);

  return NextResponse.json({ src });
}
