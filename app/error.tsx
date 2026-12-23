"use client";

import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <>
      <Navbar />
      <main className="min-h-[65vh] flex flex-col items-center justify-center px-6 text-center space-y-4">
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
          Something went wrong
        </h1>
        <p className="text-sm text-gray-600 max-w-md">
          An unexpected error occurred while loading this page. Please try
          again.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={reset}
            className="px-5 py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm font-medium"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
          >
            Go Home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
