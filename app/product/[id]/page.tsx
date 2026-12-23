import ProductDetails from "@/components/ProductDetails";
import { fetchProductById } from "@/utils/actions/product.action";
import { notFound } from "next/navigation";

export default async function Product({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductById(id);

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
