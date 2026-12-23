import BuyNowPage from "@/components/BuyNowPage";
import { fetchAddresses } from "@/utils/actions/address.actions";
import { fetchProductById } from "@/utils/actions/product.action";
import { createClient } from "@/utils/supabase/server";
import { notFound, redirect } from "next/navigation";

export default async function BuyNow({
  params,
  searchParams,
}: {
  params: Promise<{ productId: string }>;
  searchParams: Promise<{ size?: string; color?: string }>;
}) {
  const { productId } = await params;
  const { size, color } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/buy-now/${productId}`)}`);
  }

  const [product, addresses] = await Promise.all([
    fetchProductById(productId),
    fetchAddresses(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <BuyNowPage
      product={product}
      addresses={addresses}
      initialSize={size}
      initialColor={color}
    />
  );
}
