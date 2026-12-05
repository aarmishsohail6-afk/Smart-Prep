"use client";

import { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const verified = searchParams.get("verified");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        if (result.error === "EMAIL_NOT_VERIFIED") {
          setError("Please verify your email before logging in.");
        } else {
          setError("Invalid email or password. Please try again.");
        }
        return;
      }

      if (result?.ok) {
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();

        if (session?.user?.role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push(callbackUrl);
        }
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101329] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-block">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              <span className="text-[#C9C6D6]">SmartPrep</span>{" "}
              <span className="text-[#C8FF1F]">Station</span>
            </h1>
          </Link>
          <p className="text-[#C9C6D6] text-sm mt-1.5">Sign in to your account</p>
        </div>

        {/* Concentric Card: outer 28px/32px - padding 16px/20px = inner 12px */}
        <div className="bg-[#1D2244] rounded-[28px] p-4 sm:rounded-[32px] sm:p-5 border border-[rgba(201,198,214,0.14)] auth-card-shadow">
          {verified && (
            <div className="mb-4 p-3 bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-[12px] flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#C8FF1F] shrink-0" strokeWidth={2} />
              <p className="text-[#C9C6D6] text-sm">
                Email verified. You can now sign in.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/25 rounded-[12px]">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#C9C6D6] mb-1.5">
                Email Address
              </label>
              <input
                {...register("email")}
                id="login-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-[12px] px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm"
              />
              {errors.email && (
                <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-[#C9C6D6]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#C8FF1F] hover:text-[#B4EA10]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register("password")}
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-[12px] px-4 py-3 pr-12 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm font-space-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9995AD] hover:text-[#C9C6D6] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs mt-1.5">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                {...register("rememberMe")}
                type="checkbox"
                id="rememberMe"
                className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#161A35] text-[#C8FF1F] focus:ring-[#C8FF1F]"
              />
              <label
                htmlFor="rememberMe"
                className="text-sm text-[#C9C6D6] cursor-pointer"
              >
                Remember me
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 disabled:cursor-not-allowed text-[#161A35] font-semibold py-3 rounded-[12px] transition-colors flex items-center justify-center gap-2 mt-2 active:scale-[0.98] otp-tile-shadow"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[rgba(255,255,255,0.08)]" />
            <span className="text-[#9995AD] text-xs">or</span>
            <div className="flex-1 h-px bg-[rgba(255,255,255,0.08)]" />
          </div>

          {/* Google Sign In */}
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className="w-full flex items-center justify-center gap-3 bg-[#161A35] hover:bg-[#252B54] border border-[rgba(201,198,214,0.14)] rounded-[12px] py-3 text-[#C9C6D6] font-medium text-sm transition-colors otp-tile-shadow active:scale-[0.98]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-[#C9C6D6] text-sm mt-5">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="text-[#C8FF1F] hover:text-[#B4EA10] font-medium"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#101329] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}