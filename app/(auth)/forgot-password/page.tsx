"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

const schema = z.object({
  email: z.string().email("Invalid email address"),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        setIsSuccess(true);
      } else {
        setError(result.error || "Something went wrong.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#161A35] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <h1 className="text-3xl font-extrabold text-[#C9C6D6]">SmartPrep <span className="text-[#C8FF1F]">Station</span></h1>
          </Link>
          <p className="text-[#C9C6D6] mt-2">Reset your password</p>
        </div>

        <div className="bg-[#1D2244] rounded-2xl p-8 border border-[rgba(201,198,214,0.14)]">
          {!isSuccess ? (
            <>
              <p className="text-[#C9C6D6] text-sm mb-6">
                Enter your email address and we'll send you a link to reset
                your password.
              </p>

              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      {...register("email")}
                      type="email"
                      placeholder="john@example.com"
                      className="w-full bg-[rgba(255,255,255,0.08)] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 pl-11 text-[#C9C6D6] placeholder:text-[#C9C6D6]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
                    />
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C9C6D6]/80" />
                  </div>
                  {errors.email && (
                    <p className="text-red-400 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 disabled:cursor-not-allowed text-[#161A35] font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <CheckCircle2 className="w-16 h-16 text-[#C8FF1F] mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#C9C6D6] mb-2">
                Check your email
              </h2>
              <p className="text-[#C9C6D6] mb-2">
                We sent a password reset link to:
              </p>
              <p className="text-[#C8FF1F] font-medium mb-6">
                {getValues("email")}
              </p>
              <p className="text-[#C9C6D6]/80 text-sm mb-6">
                The link expires in 1 hour. Check your spam folder if you
                don't see it.
              </p>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-[rgba(201,198,214,0.14)]">
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-[#C9C6D6] hover:text-[#C8FF1F] text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}