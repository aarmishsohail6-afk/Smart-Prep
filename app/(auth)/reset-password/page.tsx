"use client";

import { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";

const schema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  if (!token) {
    return (
      <div className="min-h-screen bg-[#161A35] flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#C9C6D6] mb-2">Invalid Link</h2>
          <p className="text-[#C9C6D6] mb-6">
            This password reset link is invalid.
          </p>
          <Link
            href="/forgot-password"
            className="bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: data.password }),
      });

      const result = await res.json();

      if (res.ok) {
        setIsSuccess(true);
        setTimeout(() => router.push("/login"), 3000);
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
        <div className="text-center mb-8">
          <Link href="/">
            <h1 className="text-3xl font-extrabold text-[#C9C6D6]">SmartPrep <span className="text-[#C8FF1F]">Station</span></h1>
          </Link>
          <p className="text-[#C9C6D6] mt-2">Create new password</p>
        </div>

        <div className="bg-[#1D2244] rounded-2xl p-8 border border-[rgba(201,198,214,0.14)]">
          {!isSuccess ? (
            <>
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      {...register("password")}
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 8 characters"
                      className="w-full bg-[rgba(255,255,255,0.08)] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 pr-12 text-[#C9C6D6] placeholder:text-[#C9C6D6]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C9C6D6] hover:text-[#C9C6D6]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-400 text-xs mt-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      {...register("confirmPassword")}
                      type={showConfirm ? "text" : "password"}
                      placeholder="Repeat new password"
                      className="w-full bg-[rgba(255,255,255,0.08)] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 pr-12 text-[#C9C6D6] placeholder:text-[#C9C6D6]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C9C6D6] hover:text-[#C9C6D6]"
                    >
                      {showConfirm ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-1">
                      {errors.confirmPassword.message}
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
                      Resetting...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <CheckCircle2 className="w-16 h-16 text-[#C8FF1F] mx-auto mb-4" />
              <h2 className="text-xl font-bold text-[#C9C6D6] mb-2">
                Password Reset! 🎉
              </h2>
              <p className="text-[#C9C6D6] mb-6">
                Your password has been reset successfully. Redirecting to
                login...
              </p>
              <Link
                href="/login"
                className="inline-block bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-3 px-8 rounded-lg transition-colors"
              >
                Go to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#161A35] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}