import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getServerSession } from "next-auth";
import { authOptions } from "@/src/lib/auth/options";
import { connectToDatabase } from "@/src/lib/db/connect";
import { Product } from "@/src/lib/db/models/Product";
import { Order } from "@/src/lib/db/models\Order";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { message: "Authentification requise" },
        { status: 401 }
      );
    }

    const { items, shippingAddress } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: "Aucun article dans le panier" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const productIds = items.map((i: any) => i.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();

    const orderItems = items.map((item: any) => {
      const product = dbProducts.find(
        (p) => p._id.toString() === item.productId
      );
      if (!product) {
        throw new Error("Produit introuvable");
      }
      return {
        name: product.name,
        qty: item.qty,
        image: product.images?.[0]?.url ?? "",
        price: product.price,
        product: product._id,
      };
    });

    const itemsPrice = orderItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    const shippingPrice = 0;
    const taxPrice = 0;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    const order = await Order.create({
      user: (session.user as any).id,
      orderItems,
      shippingAddress,
      paymentMethod: "stripe",
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      orderItems.map((item) => ({
        quantity: item.qty,
        price_data: {
          currency: "eur",
          product_data: {
            name: item.name,
            images: [item.image],
          },
          unit_amount: Math.round(item.price * 100),
        },
      }));

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? process.env.VERCEL_URL ?? "";

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/cancel`,
      client_reference_id: order._id.toString(),
    });

    return NextResponse.json(
      { id: checkoutSession.id, url: checkoutSession.url },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/checkout]", error);
    return NextResponse.json(
      { message: "Erreur lors de la création de la session de paiement" },
      { status: 500 }
    );
  }
}

