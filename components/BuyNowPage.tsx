"use client";

import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import { assets } from "@/public/assets/assets";
import { AddressParams, ProductParams } from "@/shared.types";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

const BuyNowPage = ({
  product,
  addresses,
  initialSize,
  initialColor,
}: {
  product: ProductParams;
  addresses: AddressParams[];
  initialSize?: string;
  initialColor?: string;
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>(
    initialSize && product.sizes?.includes(initialSize)
      ? initialSize
      : product.sizes?.[0] ?? "",
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    initialColor && product.colors?.includes(initialColor)
      ? initialColor
      : product.colors?.[0] ?? "",
  );
  const [selectedAddress, setSelectedAddress] = useState<AddressParams | null>(
    null,
  );
  const [paying, setPaying] = useState(false);

  const outOfStock = product.quantity <= 0;
  const subtotal = Number(product.price) * quantity;
  const shippingTotal = Number(product.product_shipping_fee ?? 0) * quantity;
  const grandTotal = subtotal + shippingTotal;

  useEffect(() => {
    if (addresses && addresses.length > 0) {
      const defaultAddress =
        addresses.find((a) => a.is_default === true) ?? addresses[0];
      setSelectedAddress((prev) => prev ?? defaultAddress);
    }
  }, [addresses]);

  const increaseQTY = () => {
    if (quantity >= product.quantity) {
      toast.error(`Only ${product.quantity} unit(s) available in stock`);
      return;
    }
    setQuantity((prev) => prev + 1);
  };

  const decreaseQTY = () => {
    if (quantity === 1) {
      toast.error("Quantity cannot be less than 1");
      return;
    }
    setQuantity((prev) => prev - 1);
  };

  const handleAddressSelect = (address: AddressParams) => {
    setSelectedAddress(address);
    setIsDropdownOpen(false);
  };

  const payNow = async () => {
    if (outOfStock) {
      toast.error("This product is currently out of stock.");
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
          source: "buy-now",
          addressId: selectedAddress.id,
          items: [
            {
              productId: product.id,
              quantity,
              size: selectedSize || null,
              color: selectedColor || null,
            },
          ],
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
              Checkout{" "}
              <span className="font-medium text-[#043033]">Buy Now</span>
            </p>
          </div>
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
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="flex items-center gap-4 py-4 md:px-4 px-1">
                    <div>
                      <div className="rounded-lg overflow-hidden bg-gray-500/10 relative w-20 h-20">
                        {product.image_url_array?.[0] && (
                          <Image
                            src={product.image_url_array[0]}
                            alt={product.name}
                            className="object-cover mix-blend-multiply"
                            fill
                          />
                        )}
                      </div>
                    </div>
                    <div className="text-sm space-y-1">
                      <p className="text-gray-800 font-medium">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {outOfStock
                          ? "Out of stock"
                          : `${product.quantity} available`}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 md:px-4 px-1 text-gray-600">
                    {currency}
                    {Number(product.price).toLocaleString()}
                  </td>
                  <td className="py-4 md:px-4 px-1">
                    <div className="flex items-center md:gap-2 gap-1">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={decreaseQTY}
                        disabled={outOfStock}
                      >
                        <Image
                          src={assets.decrease_arrow}
                          alt="Decrease"
                          className="w-4 h-4"
                        />
                      </button>

                      <input
                        value={quantity}
                        readOnly
                        type="text"
                        className="w-10 border rounded text-center appearance-none py-0.5"
                      />

                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={increaseQTY}
                        disabled={outOfStock}
                      >
                        <Image
                          src={assets.increase_arrow}
                          alt="Increase"
                          className="w-4 h-4"
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((each) => (
                    <button
                      type="button"
                      key={each}
                      onClick={() => setSelectedSize(each)}
                      className={`text-sm rounded-lg px-3 py-1.5 border transition ${
                        selectedSize === each
                          ? "bg-[#043033] text-white border-[#043033]"
                          : "border-gray-300 text-gray-700 hover:border-black"
                      }`}
                    >
                      {each}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors && product.colors.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Select Color
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((each) => (
                    <button
                      type="button"
                      key={each}
                      onClick={() => setSelectedColor(each)}
                      className={`text-sm rounded-lg px-3 py-1.5 border transition ${
                        selectedColor === each
                          ? "bg-[#043033] text-white border-[#043033]"
                          : "border-gray-300 text-gray-700 hover:border-black"
                      }`}
                    >
                      {each}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/"
            className="inline-flex group items-center mt-8 gap-2 text-[#fce3c7] bg-black rounded-2xl py-2 px-4 hover:bg-gray-800 transition"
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
                        onClick={() => handleAddressSelect(address)}
                        key={address.id}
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
                    <li className="border-t mt-1">
                      <Link
                        href="/address"
                        className="block px-4 py-2 hover:bg-gray-500/10 cursor-pointer text-center text-[#043033] font-medium"
                      >
                        + Add New Address
                      </Link>
                    </li>
                  </ul>
                )}
              </div>
            </div>

            <hr className="border-gray-500/30 my-5" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <p className="text-gray-600">Subtotal</p>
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
                  {shippingTotal.toLocaleString(undefined, {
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

            {outOfStock ? (
              <button
                type="button"
                disabled
                className="bg-gray-300 text-gray-600 text-center p-3 w-full mt-5 rounded cursor-not-allowed"
              >
                Out of Stock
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
      </div>
      <Footer />
    </>
  );
};

export default BuyNowPage;
