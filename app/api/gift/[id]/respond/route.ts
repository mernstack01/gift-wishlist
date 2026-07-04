import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { GiftRequest } from "@/models/GiftRequest";
import { z } from "zod";

type Context = {
  params: Promise<{ id: string }>;
};

const RespondSchema = z.discriminatedUnion("choiceType", [
  z.object({
    choiceType: z.literal("option"),
    chosenOptionId: z.string().min(1)
  }),
  z.object({
    choiceType: z.literal("wishlist"),
    wishlist: z.string().trim().min(1).max(1000)
  })
]);

export async function POST(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const parsed = RespondSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  await connectMongo();
  const giftRequest = await GiftRequest.findOne({ publicId: id });

  if (!giftRequest) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (giftRequest.response) {
    return NextResponse.json({ error: "already_responded" }, { status: 409 });
  }

  if (parsed.data.choiceType === "option") {
    const option = giftRequest.options.id(parsed.data.chosenOptionId);
    if (!option) {
      return NextResponse.json({ error: "invalid_option" }, { status: 400 });
    }

    giftRequest.response = {
      choiceType: "option",
      chosenOptionId: new mongoose.Types.ObjectId(parsed.data.chosenOptionId),
      respondedAt: new Date()
    };
  } else {
    giftRequest.response = {
      choiceType: "wishlist",
      wishlist: parsed.data.wishlist,
      respondedAt: new Date()
    };
  }

  giftRequest.status = "responded";
  await giftRequest.save();

  return NextResponse.json({ ok: true });
}
