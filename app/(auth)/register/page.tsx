"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { evaluatePassword, generateStrongPassword } from "@/lib/password";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

function PeekingWatcher({ lookingAway }: { lookingAway: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none flex flex-col items-center"
    >
      {/* Eyes / head peeking over top rim */}
      <svg
        width="44"
        height="22"
        viewBox="0 0 44 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        {/* Subtle head dome */}
        <path
          d="M8 21C8 11.611 14.268 4 22 4C29.732 4 36 11.611 36 21"
          fill="#252B54"
          stroke="rgba(201,198,214,0.28)"
          strokeWidth="1.2"
        />

        {lookingAway ? (
          /* Eyes closed / looking away when password is revealed */
          <g className="transition-all duration-200">
            <path
              d="M14 14.5C15.2 16 17.3 16 18.5 14.5"
              stroke="#C9C6D6"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M25.5 14.5C26.7 16 28.8 16 30 14.5"
              stroke="#C9C6D6"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        ) : (
          /* Eyes open & watching when masked */
          <g className="transition-all duration-200">
            <ellipse cx="16.5" cy="14" rx="2.4" ry="3.1" fill="#C9C6D6" />
            <circle cx="16.8" cy="14.3" r="1.25" fill="#161A35" />
            <ellipse cx="27.5" cy="14" rx="2.4" ry="3.1" fill="#C9C6D6" />
            <circle cx="27.8" cy="14.3" r="1.25" fill="#161A35" />
          </g>
        )}

        {/* Tiny paws gripping the input rim */}
        <g fill="#C9C6D6">
          <circle cx="9.5" cy="21" r="1.4" />
          <circle cx="12.8" cy="21" r="1.4" />
          <circle cx="16" cy="21" r="1.4" />
          <circle cx="28" cy="21" r="1.4" />
          <circle cx="31.2" cy="21" r="1.4" />
          <circle cx="34.5" cy="21" r="1.4" />
        </g>
      </svg>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [privacyHovered, setPrivacyHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError: setFieldError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const email = watch("email", "");
  const password = watch("password", "");
  const pwEval = evaluatePassword(password, email);

  // Outline meter color & stroke percentage
  const meterColor =
    pwEval.score === 1
      ? "#ef4444"
      : pwEval.score === 2
      ? "#f97316"
      : pwEval.score === 3
      ? "#38bdf8"
      : pwEval.score === 4
      ? "#C8FF1F"
      : "rgba(201,198,214,0.18)";

  const meterPercent =
    pwEval.score === 1
      ? 25
      : pwEval.score === 2
      ? 50
      : pwEval.score === 3
      ? 75
      : pwEval.score === 4
      ? 100
      : 0;

  const handleSuggestPassword = () => {
    const suggested = generateStrongPassword();
    setValue("password", suggested, { shouldValidate: true, shouldDirty: true });
    clearErrors("password");
    setShowPassword(true);
    inputRef.current?.focus();
  };

  const onSubmit = async (data: RegisterForm) => {
    const check = evaluatePassword(data.password, data.email);
    if (!check.isValid) {
      setFieldError("password", {
        type: "manual",
        message: check.reason || "Please choose a stronger password",
      });
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "Registration failed. Please try again.");
        return;
      }

      router.push(
        `/verify-email?email=${encodeURIComponent(data.email)}&sent=true`
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const { ref: registerPasswordRef, ...passwordRegisterProps } = register("password");
  const chars = password.split("");
  const visibleTailCount = 9;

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
          <p className="text-[#C9C6D6] text-sm mt-1.5">Create your account</p>
        </div>

        {/* Concentric Card: outer 28px/32px - padding 16px/20px = inner 12px */}
        <div className="bg-[#1D2244] rounded-[28px] p-4 sm:rounded-[32px] sm:p-5 border border-[rgba(201,198,214,0.14)] auth-card-shadow">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/25 rounded-[12px]">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="register-name" className="block text-sm font-medium text-[#C9C6D6] mb-1.5">
                Full Name
              </label>
              <input
                {...register("name")}
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-[12px] px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm"
              />
              {errors.name && (
                <p className="text-red-400 text-xs mt-1.5">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="register-email" className="block text-sm font-medium text-[#C9C6D6] mb-1.5">
                Email Address
              </label>
              <input
                {...register("email")}
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-[12px] px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm"
              />
              {errors.email && (
                <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="register-phone" className="block text-sm font-medium text-[#C9C6D6] mb-1.5">
                Phone Number <span className="text-[#9995AD] text-xs font-normal">(optional)</span>
              </label>
              <input
                {...register("phone")}
                id="register-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+92 300 1234567"
                className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-[12px] px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] transition-colors text-sm"
              />
            </div>

            {/* Password with Outline Meter, Monospace Morph, Privacy Glass, and Peeking Character */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="register-password" className="block text-sm font-medium text-[#C9C6D6]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleSuggestPassword}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#C8FF1F] hover:text-[#B4EA10] transition-colors"
                >
                  <RefreshCw className="w-3 h-3" strokeWidth={2} />
                  Suggest strong password
                </button>
              </div>

              <div
                className="relative mt-4"
                onMouseEnter={() => setPrivacyHovered(true)}
                onMouseLeave={() => setPrivacyHovered(false)}
              >
                {/* Peeking character sitting on top-right rim */}
                <div className="absolute -top-[19px] right-4 z-20">
                  <PeekingWatcher lookingAway={showPassword} />
                </div>

                {/* Input surface */}
                <div className="relative rounded-[12px] bg-[#161A35] overflow-hidden">
                  {/* Outline-as-meter SVG perimeter */}
                  <svg
                    className="pointer-events-none absolute inset-0 w-full h-full z-20"
                    aria-hidden="true"
                  >
                    <rect
                      x="1"
                      y="1"
                      width="calc(100% - 2px)"
                      height="calc(100% - 2px)"
                      rx="11"
                      ry="11"
                      fill="none"
                      stroke="rgba(201,198,214,0.18)"
                      strokeWidth="1.5"
                    />
                    {password.length > 0 && (
                      <rect
                        x="1"
                        y="1"
                        width="calc(100% - 2px)"
                        height="calc(100% - 2px)"
                        rx="11"
                        ry="11"
                        fill="none"
                        stroke={meterColor}
                        strokeWidth="2"
                        pathLength={100}
                        strokeDasharray="100"
                        strokeDashoffset={100 - meterPercent}
                        style={{
                          transition:
                            "stroke-dashoffset 260ms cubic-bezier(0.32, 0.72, 0, 1), stroke 200ms ease",
                        }}
                      />
                    )}
                  </svg>

                  {/* Synchronized monospace morphing & privacy-glass display layer */}
                  {password.length > 0 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 right-12 px-4 flex items-center overflow-hidden font-space-mono text-[15px] tracking-[0.06em] select-none z-10"
                    >
                      <div className="flex items-center whitespace-pre">
                        {chars.map((ch, idx) => {
                          const isOldChar =
                            showPassword &&
                            chars.length > visibleTailCount &&
                            idx < chars.length - visibleTailCount &&
                            !privacyHovered;
                          return (
                            <span
                              key={idx}
                              style={{
                                transition:
                                  "filter 180ms ease, opacity 180ms ease, color 180ms ease",
                                transitionDelay: `${Math.min(idx * 12, 140)}ms`,
                                filter: isOldChar ? "blur(4px)" : "blur(0px)",
                                opacity: isOldChar ? 0.55 : 1,
                              }}
                              className={
                                showPassword && idx === chars.length - 1
                                  ? "text-[#C8FF1F]"
                                  : "text-[#C9C6D6]"
                              }
                            >
                              {showPassword ? ch : "•"}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Privacy glass sheen overlay on masked prefix when revealed */}
                  {showPassword && chars.length > visibleTailCount && !privacyHovered && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-1 left-1 w-24 rounded-l-[10px] z-10"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(22,26,53,0.75) 0%, rgba(22,26,53,0) 100%)",
                      }}
                    />
                  )}

                  {/* Actual native input (transparent text when non-empty so monospace morph layer leads) */}
                  <input
                    {...passwordRegisterProps}
                    ref={(el) => {
                      registerPasswordRef(el);
                      inputRef.current = el;
                    }}
                    id="register-password"
                    type="text"
                    autoComplete="new-password"
                    spellCheck={false}
                    autoCapitalize="off"
                    autoCorrect="off"
                    placeholder="Create a strong password"
                    className={`relative w-full bg-transparent rounded-[12px] px-4 py-3 pr-12 font-space-mono text-[15px] tracking-[0.06em] focus:outline-none placeholder-[#9995AD] ${
                      password.length > 0 ? "text-transparent caret-[#C8FF1F]" : "text-[#C9C6D6] caret-[#C8FF1F]"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9995AD] hover:text-[#C9C6D6] transition-colors z-20"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              {/* Dynamic strength / strict rule feedback — ONLY visible once user types */}
              {password.length > 0 && (
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold" style={{ color: meterColor }}>
                    {pwEval.label}
                  </span>
                  <span className="text-[#C9C6D6] text-right truncate">
                    {pwEval.isValid ? (
                      <span className="inline-flex items-center gap-1 text-[#C9C6D6]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C8FF1F]" />
                        {showPassword && chars.length > visibleTailCount
                          ? "Privacy glass active (hover to inspect)"
                          : "Meets strict security rules"}
                      </span>
                    ) : (
                      pwEval.reason
                    )}
                  </span>
                </div>
              )}

              {errors.password && password.length === 0 && (
                <p className="text-red-400 text-xs mt-1.5">{errors.password.message}</p>
              )}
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
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[rgba(255,255,255,0.08)]" />
            <span className="text-[#9995AD] text-xs">or</span>
            <div className="flex-1 h-px bg-[rgba(255,255,255,0.08)]" />
          </div>

          {/* Google Sign Up */}
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/" })}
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
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#C8FF1F] hover:text-[#B4EA10] font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}