import OrderPage from "@/components/OrderPage";
import { fetchOrderById } from "@/utils/actions/order.actions";
import { notFound } from "next/navigation";

export default async function Order({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const orderData = await fetchOrderById(orderId);

  if (!orderData) {
    notFound();
  }

  return <OrderPage orderData={orderData} />;
}
