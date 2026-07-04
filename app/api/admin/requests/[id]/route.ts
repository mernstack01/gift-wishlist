import { NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { GiftRequest } from "@/models/GiftRequest";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  await connectMongo();
  const giftRequest = await GiftRequest.findOne({ publicId: id }).lean();

  if (!giftRequest) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({ request: giftRequest });
}

export async function DELETE(_request: Request, context: Context) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  await connectMongo();
  await GiftRequest.deleteOne({ publicId: id });

  return NextResponse.json({ ok: true });
}
