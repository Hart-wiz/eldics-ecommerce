"use client";

import { ProductParams } from "@/shared.types";
import { Navbar } from "./Navbar";
import Footer from "./Footer";
import Image from "next/image";
import Link from "next/link";
import { cartStore } from "../store/cart-store";
import toast from "react-hot-toast";
import { useState } from "react";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

const ProductDetails = ({ product }: { product: ProductParams }) => {
  const [activeImage, setActiveImage] = useState(
    product.image_url_array?.[0] ?? "",
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes?.[0] ?? "",
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors?.[0] ?? "",
  );

  const outOfStock = product.quantity <= 0;
  const categoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name ?? "General";

  const handleAddToCart = () => {
    if (outOfStock) {
      toast.error("This product is currently out of stock.");
      return;
    }
    cartStore.getState().addItem(product, {
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    });
    toast.success("Added to cart");
  };

  const buyNowParams = new URLSearchParams();
  if (selectedSize) buyNowParams.set("size", selectedSize);
  if (selectedColor) buyNowParams.set("color", selectedColor);
  const buyNowHref = `/buy-now/${product.id}${
    buyNowParams.toString() ? `?${buyNowParams.toString()}` : ""
  }`;

  return (
    <>
      <Navbar />
      <div className="px-6 md:px-16 lg:px-32 pt-14 pb-20 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          <div className="lg:px-8">
            <div className="rounded-lg overflow-hidden bg-gray-500/10 mb-4 flex items-center justify-center min-h-[320px]">
              {activeImage ? (
                <Image
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-auto object-cover mix-blend-multiply"
                  width={1280}
                  height={720}
                />
              ) : (
                <span className="text-sm text-gray-400">No image available</span>
              )}
            </div>

            {product.image_url_array && product.image_url_array.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.image_url_array.map((img, index) => (
                  <button
                    type="button"
                    key={index}
                    onClick={() => setActiveImage(img)}
                    className={`rounded-lg overflow-hidden bg-gray-100 border-2 transition ${
                      activeImage === img
                        ? "border-[#043033]"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${index + 1}`}
                      className="object-cover w-full h-20"
                      width={200}
                      height={200}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <h1 className="text-3xl font-medium text-gray-800/90 mb-3">
              {product.name}
            </h1>

            <p className="text-sm font-medium mb-2">
              {outOfStock ? (
                <span className="text-red-600">Out of stock</span>
              ) : (
                <span className="text-emerald-700">
                  In stock ({product.quantity} available)
                </span>
              )}
            </p>

            <p className="text-gray-600 mt-2">{product.description}</p>
            <p className="text-3xl font-medium mt-6">
              {currency}
              {Number(product.price).toLocaleString()}
              {product.offer_price > 0 && product.offer_price > product.price && (
                <span className="text-base font-normal text-gray-800/60 line-through ml-2">
                  {currency}
                  {Number(product.offer_price).toLocaleString()}
                </span>
              )}
            </p>
            <hr className="bg-gray-600 my-6" />

            <div className="overflow-x-auto space-y-4">
              <table className="table-auto border-collapse w-full max-w-80 text-sm">
                <tbody>
                  {product.brand && (
                    <tr>
                      <td className="text-gray-600 font-medium py-1">Brand</td>
                      <td className="text-gray-800/70 py-1">{product.brand}</td>
                    </tr>
                  )}
                  <tr>
                    <td className="text-gray-600 font-medium py-1">Category</td>
                    <td className="text-gray-800/70 py-1">{categoryName}</td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium py-1">Shipping</td>
                    <td className="text-gray-800/70 py-1">
                      {product.product_shipping_fee
                        ? `${currency}${Number(product.product_shipping_fee).toLocaleString()}`
                        : "Free"}
                    </td>
                  </tr>
                </tbody>
              </table>

              {product.product_comment && (
                <div className="mt-4">
                  <p className="text-sm text-gray-800">
                    {product.product_comment}
                  </p>
                </div>
              )}

              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Size</p>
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
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Color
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

            <div className="flex items-center mt-10 gap-4">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="w-full py-3.5 border border-[#043033] text-gray-800/80 hover:bg-gray-200 transition rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add to Cart
              </button>
              {outOfStock ? (
                <button
                  type="button"
                  disabled
                  className="w-full py-3.5 bg-gray-300 text-gray-600 text-center rounded cursor-not-allowed"
                >
                  Out of Stock
                </button>
              ) : (
                <Link
                  href={buyNowHref}
                  className="w-full py-3.5 bg-[#043033] text-white hover:bg-black transition text-center rounded"
                >
                  Buy now
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProductDetails;
