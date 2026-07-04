import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { createPublicId } from "@/lib/ids";
import { GiftRequest } from "@/models/GiftRequest";
import { z } from "zod";

const OptionSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  price: z.coerce.number().min(0).max(10000000).default(0)
});

const CreateRequestSchema = z.object({
  employeeName: z.string().trim().min(1).max(100),
  birthday: z.string().trim().max(40).optional().or(z.literal("")),
  budget: z.coerce.number().min(0).max(10000000).default(300000),
  options: z.array(OptionSchema).max(10).default([])
});

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    await connectMongo();
    const requests = await GiftRequest.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Failed to load gift requests", error);
    return NextResponse.json({ error: "database_unavailable" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const parsed = CreateRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  try {
    await connectMongo();

    let publicId = createPublicId();
    while (await GiftRequest.exists({ publicId })) {
      publicId = createPublicId();
    }

    const doc = await GiftRequest.create({
      publicId,
      employeeName: parsed.data.employeeName,
      birthday: parsed.data.birthday || undefined,
      budget: parsed.data.budget,
      options: parsed.data.options
    });

    return NextResponse.json({ request: doc }, { status: 201 });
  } catch (error) {
    console.error("Failed to create gift request", error);
    return NextResponse.json({ error: "database_unavailable" }, { status: 500 });
  }
}
