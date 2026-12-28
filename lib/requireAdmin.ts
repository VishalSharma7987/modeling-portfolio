import { NextRequest, NextResponse } from "next/server";
import { isValidSession, SESSION_COOKIE } from "./auth";

export function requireAdmin(request: NextRequest): NextResponse | null {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!isValidSession(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
