import ReviewOrderPage from "@/components/ReviewOrderPage";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fetchOrderById } from "@/utils/actions/order.actions";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function AddReview({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const orderData = await fetchOrderById(orderId);

  if (!orderData) {
    notFound();
  }

  if (orderData.status !== "completed") {
    return (
      <>
        <Navbar />
        <div className="min-h-[65vh] flex flex-col items-center justify-center px-6 text-center space-y-4">
          <h1 className="text-2xl font-semibold text-gray-800">
            {orderData.status === "reviewed"
              ? "Order Already Reviewed"
              : "Review Not Yet Available"}
          </h1>
          <p className="text-sm text-gray-600 max-w-md">
            {orderData.status === "reviewed"
              ? "You have already submitted a review for this order."
              : "You can submit a review once your order has been completed."}
          </p>
          <Link
            href="/orders"
            className="px-6 py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm"
          >
            Back to My Orders
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  return <ReviewOrderPage orderData={orderData} />;
}
