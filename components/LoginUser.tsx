"use client";

import { useAppContext } from "@/context/AppContext";
import { login, verifyToken } from "@/utils/actions/userAuth.action";
import { emailValidationSchema } from "@/utils/zodvalidations/form-validations";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";

const LoginUser = ({ nextPath = "/" }: { nextPath?: string }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [tokenPart, setTokenPart] = useState(false);
  const [token, setToken] = useState("");
  const { setSession } = useAppContext();
  const router = useRouter();

  const handleLogin = async (e?: FormEvent) => {
    e?.preventDefault();
    try {
      setLoading(true);
      const emailCheck = emailValidationSchema.safeParse({
        email: email.trim(),
      });
      if (!emailCheck.success) {
        toast.error("Please enter a valid email address");
        return;
      }

      const formData = new FormData();
      formData.append("email", email.trim());

      const loginResult = await login(formData);

      if (loginResult?.error) {
        toast.error(loginResult.error);
        return;
      }
      setTokenPart(true);
      toast.success("Check your email for your login code!");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitToken = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!token.trim()) {
      toast.error("Please enter the code from your email");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("email", email.trim());
      formData.append("token", token.trim());
      const otpVerification = await verifyToken(formData);

      if (otpVerification?.error) {
        toast.error(otpVerification.error);
        return;
      }
      if (otpVerification?.session) {
        toast.success("You are now logged in!");
        setSession(otpVerification.session);
        router.replace(nextPath);
        router.refresh();
      }
    } catch (error) {
      console.error("Error submitting token:", error);
      toast.error("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return tokenPart ? (
    <div className="bg-black min-h-screen">
      <section className="flex flex-col justify-center items-center min-h-screen gap-4 text-white px-4 w-full max-w-md mx-auto">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Enter Verification Code
          </h1>
          <p className="text-sm md:text-base text-slate-400">
            We sent a one-time code to{" "}
            <span className="text-[#fce3c7]">{email}</span>. Check your
            spam/junk folder if you don&apos;t see it.
          </p>
        </div>

        <form onSubmit={handleSubmitToken} className="w-full space-y-4 mt-2">
          <input
            aria-label="Verification code"
            placeholder="Enter code from email"
            className="w-full px-4 py-3 bg-white rounded-lg transition-all duration-200 placeholder-gray-400 text-black shadow-sm"
            name="token"
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />

          <button
            disabled={loading}
            className="w-full px-4 py-3 text-sm font-medium tracking-wide text-white transition-colors duration-300 bg-[#043033] hover:bg-[#064a4f] rounded-lg focus:outline-none disabled:opacity-60"
            type="submit"
          >
            {loading ? "Verifying..." : "Verify & Sign In"}
          </button>

          <button
            type="button"
            onClick={() => {
              setTokenPart(false);
              setToken("");
            }}
            className="w-full text-xs text-slate-400 hover:text-white transition py-1"
          >
            Use a different email
          </button>
        </form>
      </section>
    </div>
  ) : (
    <div className="bg-black min-h-screen">
      <section className="flex flex-col justify-center min-h-screen items-center gap-6 text-white w-full px-4">
        <Link href="/">
          <h1 className="text-4xl font-bold text-center text-[#fce3c7]">
            Eldics Store
          </h1>
        </Link>

        <h2 className="text-xl md:text-2xl font-bold text-center">
          Sign in with your email
        </h2>

        <form
          onSubmit={handleLogin}
          className="w-full max-w-[460px] flex flex-col gap-4"
        >
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="you@example.com"
            name="email"
            type="email"
            id="Email"
            required
            className="w-full px-4 py-3 bg-white rounded-lg transition-all duration-200 placeholder-gray-400 text-black shadow-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 text-sm font-medium tracking-wide text-white transition-colors duration-300 bg-[#043033] hover:bg-[#064a4f] rounded-lg focus:outline-none disabled:opacity-60"
          >
            {loading ? "Sending code..." : "Send Sign-In Code"}
          </button>
        </form>

        <p className="text-sm text-slate-400 text-center">
          New here? We&apos;ll automatically create an account for you.
        </p>
      </section>
    </div>
  );
};

export default LoginUser;
