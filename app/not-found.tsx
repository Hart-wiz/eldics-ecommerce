import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="min-h-[65vh] flex flex-col items-center justify-center px-6 text-center space-y-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#043033]">
          404
        </p>
        <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
          Page not found
        </h1>
        <p className="text-sm text-gray-600 max-w-md">
          The page or product you&apos;re looking for doesn&apos;t exist or may
          have been removed.
        </p>
        <Link
          href="/"
          className="px-6 py-2.5 bg-[#043033] text-white rounded-lg hover:bg-black transition text-sm font-medium"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </>
  );
}
