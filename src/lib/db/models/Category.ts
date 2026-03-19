import { Schema, model, models, Document, Types } from "mongoose";

export interface CategoryDocument extends Document {
  name: string;
  slug: string;
  image?: string;
  description?: string;
  parentCategory?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<CategoryDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    image: { type: String },
    description: { type: String },
    parentCategory: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

CategorySchema.index({ slug: 1 });

export const Category =
  (models.Category as ReturnType<typeof model<CategoryDocument>>) ||
  model<CategoryDocument>("Category", CategorySchema);

