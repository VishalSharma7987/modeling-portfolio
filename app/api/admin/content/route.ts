import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { getContent, saveContent } from "@/lib/content";

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  return NextResponse.json(await getContent());
}

export async function PUT(request: NextRequest) {
  const unauthorized = requireAdmin(request);
  if (unauthorized) return unauthorized;

  const updates = await request.json();
  const content = await getContent();

  content.profile = { ...content.profile, ...updates };
  await saveContent(content);

  return NextResponse.json(content);
}
