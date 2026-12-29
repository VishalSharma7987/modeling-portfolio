import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getContent } from "@/lib/content";

function stripHeaderInjection(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(request: NextRequest) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return NextResponse.json(
      { error: "Email sending isn't set up yet." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message || name.length > 200 || email.length > 200 || message.length > 5000) {
    return NextResponse.json({ error: "Please fill in all fields." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  const { profile } = await getContent();
  const safeName = stripHeaderInjection(name);
  const safeEmail = stripHeaderInjection(email);

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"${safeName} (via your site)" <${user}>`,
      to: profile.email || user,
      replyTo: safeEmail,
      subject: `New message from ${safeName} via your portfolio site`,
      text: `${message}\n\n— ${safeName} (${safeEmail})`,
      html: `<p>${message.replace(/\n/g, "<br/>")}</p><p>— ${safeName} (${safeEmail})</p>`,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not send the message right now." }, { status: 500 });
  }
}
