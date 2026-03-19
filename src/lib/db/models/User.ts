import { Schema, model, models, Document } from "mongoose";

export type UserRole = "user" | "admin";

export interface UserAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface UserDocument extends Document {
  name?: string;
  email: string;
  password?: string | null;
  role: UserRole;
  image?: string;
  emailVerified?: Date | null;
  addresses: UserAddress[];
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<UserAddress>(
  {
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, default: null },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    image: { type: String },
    emailVerified: { type: Date, default: null },
    addresses: {
      type: [AddressSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const User =
  (models.User as ReturnType<typeof model<UserDocument>>) ||
  model<UserDocument>("User", UserSchema);

