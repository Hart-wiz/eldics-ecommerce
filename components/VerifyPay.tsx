"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { Navbar } from "./Navbar";

interface VerifyPayProps {
  ok: boolean;
  reference: string;
  orderId?: string;
  amountNaira?: number;
  email?: string;
  error?: string;
}

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

export const VerifyPay = ({
  ok,
  reference,
  orderId,
  amountNaira,
  email,
  error,
}: VerifyPayProps) => {
  const router = useRouter();

  useEffect(() => {
    if (ok) {
      toast.success("Payment verified! Your order has been created.");
      const target = orderId ? `/order/${orderId}` : "/orders";
      const timer = setTimeout(() => {
        router.replace(target);
      }, 1500);
      return () => clearTimeout(timer);
    } else if (error) {
      toast.error(error);
    }
  }, [ok, orderId, error, router]);

  return (
    <>
      <Navbar />
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full border border-gray-200 rounded-xl p-8 text-center shadow-sm bg-white space-y-4">
          {ok ? (
            <>
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-bold">
                ✓
              </div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Payment Confirmed
              </h1>
              <p className="text-sm text-gray-600">
                Thank you for your order. Redirecting you to your order details...
              </p>
              <div className="text-left text-sm bg-gray-50 rounded-lg p-4 space-y-1.5">
                <p>
                  <span className="font-medium text-gray-700">Reference:</span>{" "}
                  <span className="text-gray-600 break-all">{reference}</span>
                </p>
                {amountNaira !== undefined && (
                  <p>
                    <span className="font-medium text-gray-700">Amount Paid:</span>{" "}
                    <span className="text-gray-600">
                      {currency}
                      {amountNaira.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </p>
                )}
                {email && (
                  <p>
                    <span className="font-medium text-gray-700">Email:</span>{" "}
                    <span className="text-gray-600">{email}</span>
                  </p>
                )}
              </div>
              <Link
                href={orderId ? `/order/${orderId}` : "/orders"}
                className="inline-block w-full py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm font-medium"
              >
                View Order
              </Link>
            </>
          ) : (
            <>
              <div className="mx-auto w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-2xl font-bold">
                !
              </div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Payment Verification Failed
              </h1>
              <p className="text-sm text-gray-600">
                {error || "We could not verify this payment."}
              </p>
              {reference && (
                <p className="text-xs text-gray-500 break-all">
                  Reference: {reference}
                </p>
              )}
              <div className="flex gap-3 pt-2">
                <Link
                  href="/orders"
                  className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
                >
                  My Orders
                </Link>
                <Link
                  href="/"
                  className="flex-1 py-2.5 bg-black text-white rounded-lg hover:bg-[#043033] transition text-sm font-medium"
                >
                  Back to Store
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};
