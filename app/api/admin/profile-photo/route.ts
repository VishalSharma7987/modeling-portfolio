import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { saveUploadedImage, UploadError } from "@/lib/saveUpload";

// Uploads the file only; it is attached to the profile (and goes live)
// when the dashboard's "Save All Changes" button is clicked.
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

  try {
    const src = await saveUploadedImage(file, "images");
    return NextResponse.json({ src });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
    throw err;
  }
}
