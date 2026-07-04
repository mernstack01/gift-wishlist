import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, setAdminCookie } from "@/lib/auth";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function safeEquals(a: string, b: string) {
  return a.length === b.length && a === b;
}

export async function POST(request: NextRequest) {
  const parsed = LoginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return NextResponse.json({ error: "admin_not_configured" }, { status: 500 });
  }

  const { email, password } = parsed.data;
  if (!safeEquals(email.toLowerCase(), adminEmail.toLowerCase()) || !safeEquals(password, adminPassword)) {
    return NextResponse.json({ error: "wrong_credentials" }, { status: 401 });
  }

  const token = await createAdminToken(email);
  await setAdminCookie(token);
  return NextResponse.json({ ok: true });
}
