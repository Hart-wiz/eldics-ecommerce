import { VerifyPay } from "@/components/VerifyPay";
import { verifyAndFulfillReference } from "@/utils/paystack";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function VerifyPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/orders");
  }

  const params = await searchParams;
  const reference = params.reference || params.trxref;
  const result = await verifyAndFulfillReference(reference, user.id);

  return (
    <VerifyPay
      ok={result.ok}
      reference={result.reference}
      orderId={result.orderIds[0]}
      amountNaira={result.amountNaira}
      email={result.email}
      error={result.error}
    />
  );
}
