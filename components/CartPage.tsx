"use client";

import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import { assets } from "@/public/assets/assets";
import { AddressParams } from "@/shared.types";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cartStore } from "../store/cart-store";
import toast from "react-hot-toast";
import { useAppContext } from "@/context/AppContext";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

const CartPage = ({
  addresses,
  isAuthenticated,
}: {
  addresses: AddressParams[];
  isAuthenticated: boolean;
}) => {
  const router = useRouter();
  const { items, decreaseQty, increaseQty, removeItem } = cartStore(
    (state) => state,
  );
  const { session } = useAppContext();
  const signedIn = isAuthenticated || Boolean(session);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressParams | null>(
    null,
  );
  const [paying, setPaying] = useState(false);

  const subtotal = items.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0,
  );

  const shippingFee = items.reduce(
    (total, item) =>
      total + Number(item.product_shipping_fee ?? 0) * item.quantity,
    0,
  );

  const grandTotal = subtotal + shippingFee;

  useEffect(() => {
    if (addresses && addresses.length > 0) {
      const defaultAddress =
        addresses.find((a) => a.is_default === true) ?? addresses[0];
      setSelectedAddress((prev) => prev ?? defaultAddress);
    }
  }, [addresses]);

  const payNow = async () => {
    if (!signedIn) {
      router.push("/login?next=/cart");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    if (!selectedAddress) {
      toast.error("Please select a shipping address.");
      return;
    }

    try {
      setPaying(true);
      const response = await fetch("/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source: "cart",
          addressId: selectedAddress.id,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            size: item.selectedSize ?? null,
            color: item.selectedColor ?? null,
          })),
        }),
      });

      const paystackResult = await response.json();

      if (!response.ok || !paystackResult?.data?.authorization_url) {
        toast.error(
          paystackResult?.error || "Could not initialize payment. Please try again.",
        );
        return;
      }

      window.location.assign(paystackResult.data.authorization_url);
    } catch (error) {
      console.error("Payment Error:", error);
      toast.error("Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="flex flex-col md:flex-row gap-10 px-6 md:px-16 lg:px-32 pt-14 mb-20 min-h-[65vh]">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-8 border-b border-gray-500/30 pb-6">
            <p className="text-2xl md:text-3xl text-gray-500">
              Your <span className="font-medium text-[#043033]">Cart</span>
            </p>
            <p className="text-lg md:text-xl text-gray-500/80">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
            </p>
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4 border border-dashed border-gray-300 rounded-xl">
              <p className="text-lg text-gray-600">Your cart is empty.</p>
              <Link
                href="/"
                className="inline-block px-6 py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead className="text-left">
                  <tr>
                    <th className="text-nowrap pb-6 md:px-4 px-1 text-gray-600 font-medium">
                      Product Details
                    </th>
                    <th className="pb-6 md:px-4 px-1 text-gray-600 font-medium">
                      Price
                    </th>
                    <th className="pb-6 md:px-4 px-1 text-gray-600 font-medium">
                      Quantity
                    </th>
                    <th className="pb-6 md:px-4 px-1 text-gray-600 font-medium">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((eachItem) => (
                    <tr key={eachItem.cartKey} className="border-b border-gray-100">
                      <td className="flex items-center gap-4 py-4 md:px-4 px-1">
                        <div>
                          <Link
                            href={`/product/${eachItem.id}`}
                            className="block rounded-lg overflow-hidden bg-gray-500/10 relative w-20 h-20"
                          >
                            {eachItem.image_url_array?.[0] && (
                              <Image
                                src={eachItem.image_url_array[0]}
                                alt={eachItem.name}
                                className="object-cover mix-blend-multiply"
                                fill
                              />
                            )}
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              removeItem(eachItem.cartKey);
                              toast.success("Item removed from cart");
                            }}
                            className="md:hidden text-xs text-[#fce3c7] bg-black rounded-2xl py-1 px-2 mt-1 hover:bg-gray-800"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="text-sm hidden md:block space-y-1">
                          <Link
                            href={`/product/${eachItem.id}`}
                            className="text-gray-800 font-medium hover:underline"
                          >
                            {eachItem.name}
                          </Link>
                          {(eachItem.selectedSize || eachItem.selectedColor) && (
                            <p className="text-xs text-gray-500">
                              {[
                                eachItem.selectedSize &&
                                  `Size: ${eachItem.selectedSize}`,
                                eachItem.selectedColor &&
                                  `Color: ${eachItem.selectedColor}`,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                          <div>
                            <button
                              type="button"
                              onClick={() => {
                                removeItem(eachItem.cartKey);
                                toast.success("Item removed from cart");
                              }}
                              className="text-xs text-[#fce3c7] mt-1 bg-black rounded-2xl py-1 px-2.5 hover:bg-gray-800 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 md:px-4 px-1 text-gray-600">
                        {currency}
                        {Number(eachItem.price).toLocaleString()}
                      </td>
                      <td className="py-4 md:px-4 px-1">
                        <div className="flex items-center md:gap-2 gap-1">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => decreaseQty(eachItem.cartKey)}
                          >
                            <Image
                              src={assets.decrease_arrow}
                              alt="Decrease"
                              className="w-4 h-4"
                            />
                          </button>
                          <input
                            readOnly
                            type="text"
                            value={eachItem.quantity}
                            className="w-10 border rounded text-center appearance-none py-0.5"
                          />
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => {
                              if (
                                typeof eachItem.stockQuantity === "number" &&
                                eachItem.stockQuantity > 0 &&
                                eachItem.quantity >= eachItem.stockQuantity
                              ) {
                                toast.error(
                                  `Only ${eachItem.stockQuantity} left in stock`,
                                );
                                return;
                              }
                              increaseQty(eachItem.cartKey);
                            }}
                          >
                            <Image
                              src={assets.increase_arrow}
                              alt="Increase"
                              className="w-4 h-4"
                            />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 md:px-4 px-1 text-gray-600">
                        {currency}
                        {(Number(eachItem.price) * eachItem.quantity).toLocaleString(
                          undefined,
                          { minimumFractionDigits: 2, maximumFractionDigits: 2 },
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Link
            href="/"
            className="inline-flex group items-center mt-6 gap-2 text-[#fce3c7] bg-black rounded-2xl py-2 px-4 hover:bg-gray-800 transition"
          >
            <Image
              className="group-hover:-translate-x-1 transition"
              src={assets.arrow_right_icon_colored}
              alt="Continue shopping"
            />
            Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="w-full md:w-96 bg-gray-500/5 p-5 rounded-lg h-fit">
          <h2 className="text-xl md:text-2xl font-medium text-gray-700">
            Order Summary
          </h2>
          <hr className="border-gray-500/30 my-5" />
          <div className="space-y-6">
            {signedIn ? (
              <div>
                <label className="text-base font-medium uppercase text-gray-600 block mb-2">
                  Select Address
                </label>
                <div className="relative inline-block w-full text-sm border rounded bg-white">
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    className="peer w-full text-left px-4 pr-2 py-2.5 bg-white text-gray-700 focus:outline-none flex items-center justify-between"
                  >
                    <span className="truncate">
                      {selectedAddress
                        ? `${selectedAddress.address}, ${selectedAddress.city}, ${selectedAddress.state}`
                        : "Select Address"}
                    </span>
                    <svg
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isDropdownOpen ? "rotate-0" : "-rotate-90"
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="#6B7280"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {isDropdownOpen && (
                    <ul className="absolute w-full bg-white border shadow-md mt-1 z-10 py-1.5 rounded">
                      {addresses.map((address) => (
                        <li
                          key={address.id}
                          onClick={() => {
                            setSelectedAddress(address);
                            setIsDropdownOpen(false);
                          }}
                          className={`px-4 py-2 hover:bg-gray-500/10 cursor-pointer ${
                            selectedAddress?.id === address.id
                              ? "bg-gray-100 font-medium"
                              : ""
                          }`}
                        >
                          {address.title ? `${address.title}: ` : ""}
                          {address.address}, {address.city}, {address.state}
                        </li>
                      ))}
                      <li
                        onClick={() => router.push("/address")}
                        className="px-4 py-2 hover:bg-gray-500/10 cursor-pointer text-center text-[#043033] font-medium border-t mt-1"
                      >
                        + Add New Address
                      </li>
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 rounded bg-white border border-gray-200 text-sm text-gray-600">
                Sign in to choose a shipping address and complete your order.
              </div>
            )}

            <hr className="border-gray-500/30 my-5" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <p className="text-gray-600">
                  Subtotal ({items.reduce((sum, i) => sum + i.quantity, 0)} items)
                </p>
                <p className="font-medium text-gray-800">
                  {currency}
                  {subtotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-600">Shipping Fee</p>
                <p className="font-medium text-gray-800">
                  {currency}
                  {shippingFee.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

              <div className="flex justify-between text-lg md:text-xl font-medium border-t pt-3">
                <p>Total</p>
                <p>
                  {currency}
                  {grandTotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>
          </div>

          {!signedIn ? (
            <Link
              href="/login?next=/cart"
              className="block bg-[#043033] text-white text-center p-3 w-full mt-5 rounded hover:bg-black transition"
            >
              Sign In to Checkout
            </Link>
          ) : items.length === 0 ? (
            <button
              type="button"
              disabled
              className="bg-gray-300 text-gray-600 text-center p-3 w-full mt-5 rounded cursor-not-allowed"
            >
              Cart Is Empty
            </button>
          ) : selectedAddress ? (
            <button
              type="button"
              disabled={paying}
              onClick={payNow}
              className="bg-black text-white text-center p-3 w-full mt-5 rounded hover:bg-[#043033] transition disabled:opacity-60"
            >
              {paying ? "Redirecting to Paystack..." : "Pay Now"}
            </button>
          ) : (
            <Link
              href="/address"
              className="block bg-[#043033] text-white text-center p-3 w-full mt-5 rounded hover:bg-black transition"
            >
              + Add a Shipping Address to Continue
            </Link>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default CartPage;
