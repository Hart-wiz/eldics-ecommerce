import { ProductParams } from "@/shared.types";
import Image from "next/image";
import Link from "next/link";

const currency = process.env.NEXT_PUBLIC_CURRENCY || "₦";

const ProductCard = ({ product }: { product: ProductParams }) => {
  const imageSrc = product.image_url_array?.[0];
  const outOfStock = product.quantity <= 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="flex flex-col items-start gap-0.5 w-full cursor-pointer"
    >
      <div className="cursor-pointer group relative bg-gray-500/10 w-full flex items-center justify-center rounded overflow-hidden aspect-square">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={product.name}
            className="group-hover:scale-105 transition object-contain p-2"
            width={400}
            height={400}
          />
        ) : (
          <span className="text-xs text-gray-400">No image</span>
        )}
        {outOfStock && (
          <span className="absolute top-2 left-2 bg-black/80 text-white text-xs px-2 py-0.5 rounded">
            Out of stock
          </span>
        )}
      </div>

      <p className="md:text-base font-medium pt-2 w-full truncate">
        {product.name}
      </p>
      <p className="w-full text-xs text-gray-500/70 truncate">
        {product.description}
      </p>

      <div className="flex items-end justify-between w-full mt-1">
        <p className="text-base font-medium">
          {currency}
          {Number(product.price).toLocaleString()}
        </p>
        <span className="max-sm:hidden px-4 py-1.5 text-gray-500 border border-gray-500/20 rounded-full text-xs hover:bg-slate-50 transition">
          {outOfStock ? "View" : "Buy now"}
        </span>
      </div>
    </Link>
  );
};

export default ProductCard;
