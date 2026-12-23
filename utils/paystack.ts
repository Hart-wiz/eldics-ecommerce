import crypto from "crypto";
import { createAdminClient } from "@/utils/supabase/admin";

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    access_code: string;
    authorization_url: string;
    reference: string;
  };
}

export interface PaystackVerificationResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at?: string;
    customer: {
      email: string;
    };
    metadata?: Record<string, unknown> | string | null;
  };
}

export function getPaystackSecret(): string {
  const secret = process.env.PAYSTACK_SECRET;
  if (!secret) {
    throw new Error(
      "[paystack] PAYSTACK_SECRET is not set. Add it to .env.local.",
    );
  }
  return secret;
}

export function getSiteUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (request) {
    const origin = request.headers.get("origin");
    if (origin) return origin.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export async function initializePaystackTransaction(params: {
  email: string;
  amountKobo: number;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInitializeResponse> {
  const response = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getPaystackSecret()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: params.email,
        amount: params.amountKobo,
        callback_url: params.callbackUrl,
        metadata: params.metadata,
      }),
      cache: "no-store",
    },
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.status || !payload?.data?.authorization_url) {
    throw new Error(
      payload?.message || "Failed to initialize Paystack transaction",
    );
  }

  return payload as PaystackInitializeResponse;
}

export async function verifyPaystackTransaction(
  reference: string,
): Promise<PaystackVerificationResponse> {
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getPaystackSecret()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new Error(
      payload?.message || "Failed to verify Paystack transaction",
    );
  }

  return payload as PaystackVerificationResponse;
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  if (!signature) return false;

  const expected = crypto
    .createHmac("sha512", getPaystackSecret())
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

/**
 * Atomically and idempotently creates order rows and decrements stock for a paid reference.
 */
export async function fulfillCheckoutSession(
  reference: string,
  paidAmountKobo: number,
): Promise<string[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("fulfill_checkout_session", {
    p_reference: reference,
    p_amount_kobo: paidAmountKobo,
  });

  if (error) {
    throw new Error(`Order fulfillment failed: ${error.message}`);
  }

  return Array.isArray(data) ? (data as string[]) : [];
}

export interface VerifyAndFulfillResult {
  ok: boolean;
  reference: string;
  orderIds: string[];
  amountNaira?: number;
  email?: string;
  error?: string;
}

export async function verifyAndFulfillReference(
  reference: string | undefined,
  expectedUserId: string,
): Promise<VerifyAndFulfillResult> {
  if (!reference || typeof reference !== "string") {
    return {
      ok: false,
      reference: "",
      orderIds: [],
      error: "Missing payment reference.",
    };
  }

  try {
    const admin = createAdminClient();
    const { data: session, error: sessionError } = await admin
      .from("checkout_sessions")
      .select("id, user_id, status, total_amount_kobo")
      .eq("paystack_reference", reference)
      .single();

    if (sessionError || !session) {
      return {
        ok: false,
        reference,
        orderIds: [],
        error: "Checkout session could not be found for this payment reference.",
      };
    }

    if (session.user_id !== expectedUserId) {
      return {
        ok: false,
        reference,
        orderIds: [],
        error: "You are not authorized to verify this payment.",
      };
    }

    const verification = await verifyPaystackTransaction(reference);

    if (!verification.status || verification.data?.status !== "success") {
      await admin
        .from("checkout_sessions")
        .update({ status: "failed" })
        .eq("id", session.id)
        .eq("status", "pending");

      return {
        ok: false,
        reference,
        orderIds: [],
        error:
          verification.message ||
          `Payment was not successful (status: ${verification.data?.status ?? "unknown"}).`,
      };
    }

    const paidAmountKobo = Number(verification.data.amount);
    if (paidAmountKobo !== Number(session.total_amount_kobo)) {
      return {
        ok: false,
        reference,
        orderIds: [],
        error: "Verified payment amount does not match your order total.",
      };
    }

    const orderIds = await fulfillCheckoutSession(reference, paidAmountKobo);

    return {
      ok: true,
      reference,
      orderIds,
      amountNaira: paidAmountKobo / 100,
      email: verification.data.customer?.email,
    };
  } catch (err) {
    console.error("verifyAndFulfillReference error:", err);
    return {
      ok: false,
      reference,
      orderIds: [],
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while verifying your payment.",
    };
  }
}
