import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { getSiteUrl, initializePaystackTransaction } from "@/utils/paystack";

const paymentRequestSchema = z.object({
  source: z.enum(["buy-now", "cart"]),
  addressId: z.string().uuid("Please select a valid shipping address."),
  items: z
    .array(
      z.object({
        productId: z.string().uuid("Invalid product identifier."),
        quantity: z.number().int().min(1).max(99),
        size: z.string().max(64).optional().nullable(),
        color: z.string().max(64).optional().nullable(),
      }),
    )
    .min(1, "Your order must contain at least one item."),
});

interface ProductRow {
  id: string;
  name: string;
  price: number | string;
  quantity: number;
  product_shipping_fee: number | null;
  image_url_array: string[] | null;
  category: { name: string } | { name: string }[] | null;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json(
        { error: "Please sign in to complete your payment." },
        { status: 401 },
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = paymentRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout payload." },
        { status: 400 },
      );
    }

    const { source, addressId, items } = parsed.data;

    // Verify selected address belongs to the authenticated user
    const { data: address, error: addressError } = await supabase
      .from("address")
      .select(
        "id, title, region, address, state, city, phone, country_code, flag",
      )
      .eq("id", addressId)
      .eq("user_id", user.id)
      .single();

    if (addressError || !address) {
      return NextResponse.json(
        { error: "Selected shipping address was not found." },
        { status: 400 },
      );
    }

    // Fetch authoritative product data from Supabase
    const uniqueProductIds = Array.from(new Set(items.map((i) => i.productId)));
    const { data: productsData, error: productsError } = await supabase
      .from("products")
      .select(
        "id, name, price, quantity, product_shipping_fee, image_url_array, category:categories!fk_category(name)",
      )
      .in("id", uniqueProductIds);

    if (productsError || !productsData) {
      return NextResponse.json(
        { error: "Unable to load product pricing. Please try again." },
        { status: 500 },
      );
    }

    const productMap = new Map<string, ProductRow>();
    for (const p of productsData as unknown as ProductRow[]) {
      productMap.set(p.id, p);
    }

    // Check aggregated stock across all variants of each product
    const totalQtyByProduct = new Map<string, number>();
    for (const item of items) {
      totalQtyByProduct.set(
        item.productId,
        (totalQtyByProduct.get(item.productId) ?? 0) + item.quantity,
      );
    }

    for (const [productId, requestedQty] of totalQtyByProduct.entries()) {
      const product = productMap.get(productId);
      if (!product) {
        return NextResponse.json(
          { error: "One or more products in your order are no longer available." },
          { status: 400 },
        );
      }
      if (product.quantity < requestedQty) {
        return NextResponse.json(
          {
            error:
              product.quantity <= 0
                ? `${product.name} is currently out of stock.`
                : `Only ${product.quantity} unit(s) of ${product.name} left in stock.`,
          },
          { status: 400 },
        );
      }
    }

    // Compute authoritative totals server-side
    let subtotal = 0;
    let shippingFee = 0;

    const normalizedItems = items.map((item) => {
      const product = productMap.get(item.productId)!;
      const unitPrice = Number(product.price);
      const unitShipping = Number(product.product_shipping_fee ?? 0);
      const lineSubtotal = unitPrice * item.quantity;
      const lineShipping = unitShipping * item.quantity;
      const lineTotal = Number((lineSubtotal + lineShipping).toFixed(2));

      subtotal += lineSubtotal;
      shippingFee += lineShipping;

      const categoryName = Array.isArray(product.category)
        ? product.category[0]?.name ?? null
        : product.category?.name ?? null;

      return {
        product_id: product.id,
        product_name: product.name,
        product_category: categoryName,
        image_url: product.image_url_array?.[0] ?? "",
        unit_price: unitPrice,
        unit_shipping: unitShipping,
        quantity: item.quantity,
        line_total: lineTotal,
        size: item.size || null,
        color: item.color || null,
      };
    });

    subtotal = Number(subtotal.toFixed(2));
    shippingFee = Number(shippingFee.toFixed(2));
    const totalAmount = Number((subtotal + shippingFee).toFixed(2));
    const totalAmountKobo = Math.round(totalAmount * 100);

    if (totalAmountKobo <= 0) {
      return NextResponse.json(
        { error: "Order total must be greater than zero." },
        { status: 400 },
      );
    }

    const siteUrl = getSiteUrl(request);
    const callbackUrl =
      source === "buy-now"
        ? `${siteUrl}/verify-payment`
        : `${siteUrl}/verify-payment-cart`;

    const paystackResult = await initializePaystackTransaction({
      email: user.email,
      amountKobo: totalAmountKobo,
      callbackUrl,
      metadata: {
        user_id: user.id,
        source,
      },
    });

    const admin = createAdminClient();
    const { error: sessionInsertError } = await admin
      .from("checkout_sessions")
      .insert({
        user_id: user.id,
        user_email: user.email,
        paystack_reference: paystackResult.data.reference,
        source,
        items: normalizedItems,
        address_snapshot: address,
        subtotal,
        shipping_fee: shippingFee,
        total_amount: totalAmount,
        total_amount_kobo: totalAmountKobo,
        status: "pending",
      });

    if (sessionInsertError) {
      console.error("Failed to persist checkout session:", sessionInsertError);
      return NextResponse.json(
        { error: "Could not create checkout session. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json(paystackResult);
  } catch (error) {
    console.error("Payment API Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 },
    );
  }
}
