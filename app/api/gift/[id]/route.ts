import { NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { GiftRequest } from "@/models/GiftRequest";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  await connectMongo();

  const giftRequest = await GiftRequest.findOne({ publicId: id }).lean();
  if (!giftRequest) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({
    request: {
      publicId: giftRequest.publicId,
      employeeName: giftRequest.employeeName,
      birthday: giftRequest.birthday,
      budget: giftRequest.budget,
      status: giftRequest.status
    },
    options: giftRequest.options,
    alreadyResponded: Boolean(giftRequest.response)
  });
}
