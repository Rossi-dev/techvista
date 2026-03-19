import { Schema, model, models, Document, Types } from "mongoose";

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductDocument extends Document {
  name: string;
  slug: string;
  description: string;
  richDescription?: string;
  images: ProductImage[];
  brand?: string;
  price: number;
  compareAtPrice?: number;
  category: Types.ObjectId;
  countInStock: number;
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductImageSchema = new Schema<ProductImage>(
  {
    url: { type: String, required: true },
    alt: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    richDescription: { type: String },
    images: {
      type: [ProductImageSchema],
      default: [],
    },
    brand: { type: String },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    countInStock: { type: Number, required: true, default: 0 },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ slug: 1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ category: 1 });

export const Product =
  (models.Product as ReturnType<typeof model<ProductDocument>>) ||
  model<ProductDocument>("Product", ProductSchema);

