import mongoose, { Schema, models, model } from "mongoose";

export type GiftOption = {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  price?: number;
};

export type GiftResponse = {
  choiceType: "option" | "wishlist";
  chosenOptionId?: mongoose.Types.ObjectId;
  wishlist?: string;
  respondedAt: Date;
};

export type GiftRequestDocument = mongoose.Document & {
  publicId: string;
  employeeName: string;
  birthday?: string;
  budget: number;
  status: "pending" | "responded" | "archived";
  options: GiftOption[];
  response?: GiftResponse;
  createdAt: Date;
  updatedAt: Date;
};

const GiftOptionSchema = new Schema<GiftOption>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 300 },
    price: { type: Number, min: 0, max: 10000000, default: 0 }
  },
  { _id: true }
);

const GiftResponseSchema = new Schema<GiftResponse>(
  {
    choiceType: { type: String, enum: ["option", "wishlist"], required: true },
    chosenOptionId: { type: Schema.Types.ObjectId },
    wishlist: { type: String, trim: true, maxlength: 1000 },
    respondedAt: { type: Date, required: true }
  },
  { _id: false }
);

const GiftRequestSchema = new Schema<GiftRequestDocument>(
  {
    publicId: { type: String, required: true, unique: true, index: true },
    employeeName: { type: String, required: true, trim: true, maxlength: 100 },
    birthday: { type: String, trim: true },
    budget: { type: Number, default: 300000, min: 0, max: 10000000 },
    status: {
      type: String,
      enum: ["pending", "responded", "archived"],
      default: "pending",
      index: true
    },
    options: { type: [GiftOptionSchema], default: [] },
    response: { type: GiftResponseSchema }
  },
  { timestamps: true }
);

export const GiftRequest =
  models.GiftRequest ||
  model<GiftRequestDocument>("GiftRequest", GiftRequestSchema);
