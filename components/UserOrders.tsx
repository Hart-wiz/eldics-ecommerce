"use client";

import { OrderParams } from "@/shared.types";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "./Navbar";
import Footer from "./Footer";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

function formatOrderDate(dateStr?: string) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const statusColors: Record<string, string> = {
  processing: "bg-amber-100 text-amber-800",
  shipped: "bg-blue-100 text-blue-800",
  delivered: "bg-indigo-100 text-indigo-800",
  completed: "bg-emerald-100 text-emerald-800",
  reviewed: "bg-teal-100 text-teal-800",
  cancelled: "bg-red-100 text-red-800",
  returned: "bg-gray-200 text-gray-800",
  waiting: "bg-yellow-100 text-yellow-800",
};

const UserOrders = ({ userOrders }: { userOrders: OrderParams[] }) => {
  return (
    <>
      <Navbar />
      <div className="flex flex-col px-6 md:px-16 lg:px-32 py-10 min-h-[70vh]">
        <div className="space-y-5 max-w-5xl w-full mx-auto">
          <h1 className="text-2xl font-medium text-gray-800">My Orders</h1>

          {userOrders.length === 0 ? (
            <div className="border border-dashed border-gray-300 rounded-xl p-12 text-center space-y-4">
              <p className="text-gray-600">You haven&apos;t placed any orders yet.</p>
              <Link
                href="/"
                className="inline-block px-6 py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm"
              >
                Browse Store
              </Link>
            </div>
          ) : (
            <div className="border-t border-gray-300 text-sm">
              {userOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col md:flex-row gap-5 justify-between py-5 px-2 border-b border-gray-200"
                >
                  <div className="flex-1 flex gap-4 max-w-80">
                    {order.image_url && (
                      <Image
                        className="w-16 h-16 rounded object-cover shrink-0 bg-gray-100"
                        src={order.image_url}
                        alt={order.product_name}
                        width={64}
                        height={64}
                      />
                    )}
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-base text-gray-900">
                        {order.product_name} × {order.quantity_bought}
                      </span>
                      <span className="text-gray-500">
                        Qty: {order.quantity_bought}
                      </span>
                      {(order.size || order.color) && (
                        <span className="text-xs text-gray-500">
                          {[
                            order.size && `Size: ${order.size}`,
                            order.color && `Color: ${order.color}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-gray-600 space-y-0.5">
                    <p className="font-medium text-gray-800">{order.address}</p>
                    <p>
                      {order.city}, {order.state}
                    </p>
                    <p>{order.region}</p>
                    <p>
                      {order.country_code} {order.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-xs">Amount paid</p>
                    <p className="font-semibold text-gray-900">
                      {currency}
                      {Number(order.amount_paid).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 items-start md:items-end">
                    <span className="text-xs text-gray-500">
                      {formatOrderDate(order.created_at)}
                    </span>
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${
                        statusColors[order.status] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status}
                    </span>
                    <div className="flex flex-row gap-2 pt-1">
                      {order.status === "completed" && (
                        <Link
                          href={`/add-review/${order.id}`}
                          className="bg-[#043033] text-[#fce3c7] px-3 py-1.5 rounded-lg text-xs hover:bg-black transition"
                        >
                          Review Product
                        </Link>
                      )}
                      <Link
                        href={`/order/${order.id}`}
                        className="bg-black text-[#fce3c7] px-3 py-1.5 rounded-lg text-xs hover:bg-gray-800 transition"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default UserOrders;
