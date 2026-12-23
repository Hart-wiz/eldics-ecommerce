"use client";

import { OrderParams } from "@/shared.types";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "./Navbar";
import Footer from "./Footer";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

const OrderPage = ({ orderData }: { orderData: OrderParams }) => {
  return (
    <>
      <Navbar />
      <div className="px-6 md:px-16 lg:px-32 pt-14 pb-20 space-y-10 min-h-[70vh]">
        <Link
          href="/orders"
          className="inline-block text-sm text-[#043033] hover:underline"
        >
          ← Back to My Orders
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          <div className="lg:px-8">
            <div className="rounded-lg overflow-hidden bg-gray-500/10 mb-4">
              {orderData.image_url && (
                <Image
                  src={orderData.image_url}
                  alt={orderData.product_name}
                  className="w-full h-auto object-cover mix-blend-multiply"
                  width={1280}
                  height={720}
                />
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <h1 className="text-3xl font-medium text-gray-800/90 mb-2">
              {orderData.product_name}
            </h1>

            <p className="text-2xl font-medium mt-4">
              {currency}
              {Number(orderData.amount_paid).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            <hr className="bg-gray-600 my-6" />

            <div className="overflow-x-auto">
              <table className="table-auto border-collapse w-full max-w-md text-sm">
                <tbody>
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      Status
                    </td>
                    <td className="text-gray-900 capitalize font-medium py-1.5">
                      {orderData.status}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      Quantity
                    </td>
                    <td className="text-gray-800/80 py-1.5">
                      {orderData.quantity_bought}
                    </td>
                  </tr>
                  {orderData.size && (
                    <tr>
                      <td className="text-gray-600 font-medium py-1.5 pr-4">
                        Size
                      </td>
                      <td className="text-gray-800/80 py-1.5">
                        {orderData.size}
                      </td>
                    </tr>
                  )}
                  {orderData.color && (
                    <tr>
                      <td className="text-gray-600 font-medium py-1.5 pr-4">
                        Color
                      </td>
                      <td className="text-gray-800/80 py-1.5">
                        {orderData.color}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      Address
                    </td>
                    <td className="text-gray-800/80 py-1.5">
                      {orderData.address}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      City / State
                    </td>
                    <td className="text-gray-800/80 py-1.5">
                      {orderData.city}, {orderData.state}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      Region
                    </td>
                    <td className="text-gray-800/80 py-1.5">
                      {orderData.region}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      Phone
                    </td>
                    <td className="text-gray-800/80 py-1.5">
                      {orderData.country_code} {orderData.phone}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1.5 pr-4">
                      Payment Ref
                    </td>
                    <td className="text-gray-800/80 py-1.5 break-all">
                      {orderData.reference_paystack}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {orderData.status === "completed" && (
              <div className="mt-8">
                <Link
                  href={`/add-review/${orderData.id}`}
                  className="inline-block px-6 py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm font-medium"
                >
                  Write a Review
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrderPage;
