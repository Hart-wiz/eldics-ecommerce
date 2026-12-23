"use client";

import { assets } from "@/public/assets/assets";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import HamX from "./HamX";
import { useAppContext } from "@/context/AppContext";
import { signOut } from "@/utils/actions/userAuth.action";
import { useRouter } from "next/navigation";
import { cartStore } from "@/store/cart-store";

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const { session, setSession } = useAppContext();
  const cartCount = cartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  );

  const router = useRouter();

  const checkIn = () => {
    setUserOpen((prev) => !prev);
  };

  const handleSignOut = async () => {
    await signOut();
    setSession(null);
    setUserOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="relative flex items-center justify-between px-6 md:px-16 lg:px-32 py-3 text-white bg-black">
      <Link href="/">
        <h1 className="text-[#fce3c7] font-semibold">Eldics Store</h1>
      </Link>

      <div className="flex items-center gap-6 lg:gap-8 max-md:hidden">
        <Link href="/" className="hover:text-gray-400 transition">
          Home
        </Link>
        <Link href="/all-products" className="hover:text-gray-400 transition">
          Shop
        </Link>
        <Link href="/about" className="hover:text-gray-400 transition">
          About Us
        </Link>
        <Link href="/contact" className="hover:text-gray-400 transition">
          Contact
        </Link>
      </div>

      <div>
        <ul className="hidden md:flex items-center gap-5">
          <li>
            <button type="button" aria-label="Search">
              <Image
                className="w-4 h-4"
                src={assets.search_icon}
                alt="search"
              />
            </button>
          </li>

          <li>
            <Link
              href="/favorites"
              aria-label="Favorites"
              className="flex items-center gap-2 hover:text-gray-400 transition"
            >
              <Image src={assets.heart_icon} alt="favorite" className="w-4" />
            </Link>
          </li>

          <li>
            <Link
              href="/cart"
              aria-label="Cart"
              className="relative flex items-center gap-2 hover:text-gray-400 transition"
            >
              <Image src={assets.cart_icon} alt="cart" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-[#fce3c7] text-black text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {cartCount}
                </span>
              )}
            </Link>
          </li>

          <li>
            <button
              type="button"
              aria-label="User menu"
              onClick={checkIn}
              className="flex items-center gap-2 hover:text-gray-400 transition"
            >
              <Image src={assets.user_icon} alt="user" />
            </button>
          </li>
        </ul>

        {/* Mobile icons */}
        <div className="md:hidden flex items-center justify-center gap-4">
          <button type="button" aria-label="Search">
            <Image className="w-5 h-5" src={assets.search_icon} alt="search" />
          </button>

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative flex items-center gap-2 hover:text-gray-400 transition"
          >
            <Image src={assets.cart_icon} alt="cart" className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#fce3c7] text-black text-[10px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="User menu"
            onClick={checkIn}
            className="flex items-center gap-2 hover:text-gray-400 transition"
          >
            <Image src={assets.user_icon} alt="user" className="w-6 h-6" />
          </button>

          <HamX isOpen={isOpen} setIsOpen={setIsOpen} />
        </div>

        {userOpen && (
          <div className="absolute w-[280px] py-5 px-4 flex flex-col bg-black text-white top-full right-0 z-30 rounded-b-2xl shadow-lg border-t border-gray-800">
            <div className="flex flex-row justify-center items-center pb-3 border-b border-gray-800">
              {session ? (
                <p className="text-[#fce3c7] text-sm truncate">
                  {session.user.email}
                </p>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setUserOpen(false)}
                  className="hover:text-[#fce3c7] transition font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>

            {session && (
              <div className="flex flex-col items-center gap-2.5 mt-3 text-sm">
                <Link
                  href="/profile"
                  onClick={() => setUserOpen(false)}
                  className="hover:text-[#fce3c7] transition"
                >
                  My Profile
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setUserOpen(false)}
                  className="hover:text-[#fce3c7] transition"
                >
                  My Orders
                </Link>
                <Link
                  href="/address"
                  onClick={() => setUserOpen(false)}
                  className="hover:text-[#fce3c7] transition"
                >
                  My Addresses
                </Link>
                <Link
                  href="/reviews"
                  onClick={() => setUserOpen(false)}
                  className="hover:text-[#fce3c7] transition"
                >
                  My Reviews
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-1 text-red-400 hover:text-red-300 transition"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="md:hidden fixed inset-y-0 right-0 w-[70%] bg-black text-white top-[52px] z-20 shadow-xl">
          <div className="flex flex-col items-center gap-6 mt-16">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="hover:text-gray-400 transition"
            >
              Home
            </Link>
            <Link
              href="/all-products"
              onClick={() => setIsOpen(false)}
              className="hover:text-gray-400 transition"
            >
              Shop
            </Link>
            <Link
              href="/about"
              onClick={() => setIsOpen(false)}
              className="hover:text-gray-400 transition"
            >
              About Us
            </Link>
            <Link
              href="/contact"
              onClick={() => setIsOpen(false)}
              className="hover:text-gray-400 transition"
            >
              Contact
            </Link>
            <Link
              href="/favorites"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 hover:text-gray-400 transition"
            >
              Favorites
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};
