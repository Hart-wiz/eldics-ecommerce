import { NextResponse } from "next/server";
import {
  fulfillCheckoutSession,
  verifyPaystackWebhookSignature,
} from "@/utils/paystack";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!verifyPaystackWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 },
      );
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        reference?: string;
        amount?: number;
        status?: string;
      };
    };

    if (payload.event === "charge.success") {
      const reference = payload.data?.reference;
      const amountKobo = Number(payload.data?.amount ?? 0);

      if (!reference || payload.data?.status !== "success") {
        return NextResponse.json({ received: true });
      }

      await fulfillCheckoutSession(reference, amountKobo);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
