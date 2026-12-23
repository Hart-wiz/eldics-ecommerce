import { VerifyPayCart } from "@/components/VerifyPayCart";
import { verifyAndFulfillReference } from "@/utils/paystack";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function VerifyPaymentPageCart({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/cart");
  }

  const params = await searchParams;
  const reference = params.reference || params.trxref;
  const result = await verifyAndFulfillReference(reference, user.id);

  return (
    <VerifyPayCart
      ok={result.ok}
      reference={result.reference}
      orderCount={result.orderIds.length}
      amountNaira={result.amountNaira}
      email={result.email}
      error={result.error}
    />
  );
}
