import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { connectToDatabase } from "@/src/lib/db/connect";
import { Order } from "@/src/lib/db/models/Order";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return new NextResponse("Webhook non configuré", { status: 400 });
  }

  let event: Stripe.Event;

  try {
    const text = await req.text();
    event = stripe.webhooks.constructEvent(text, sig, webhookSecret);
  } catch (err) {
    console.error("Erreur de signature Stripe:", err);
    return new NextResponse("Signature invalide", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.client_reference_id;

      if (orderId) {
        await connectToDatabase();
        await Order.findByIdAndUpdate(orderId, {
          isPaid: true,
          paidAt: new Date(),
          status: "processing",
          paymentResult: {
            id: session.payment_intent as string,
            status: session.payment_status,
            email_address: session.customer_details?.email ?? undefined,
          },
        });
      }
    }

    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("[POST /api/webhook]", error);
    return new NextResponse("Erreur serveur", { status: 500 });
  }
}

