"use client";

import { useEffect, useState, Suspense, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";

type VerifyState = "idle" | "submitting" | "verified" | "error";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialEmail = searchParams.get("email") || "";
  const legacyToken = searchParams.get("token");

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [state, setState] = useState<VerifyState>(legacyToken ? "submitting" : "idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [countdown, setCountdown] = useState(initialEmail ? 60 : 0);
  const [isResending, setIsResending] = useState(false);
  const [resendNotice, setResendNotice] = useState("");

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const hasVerifiedLegacy = useRef(false);

  // Support any legacy link token seamlessly
  useEffect(() => {
    if (legacyToken && !hasVerifiedLegacy.current) {
      hasVerifiedLegacy.current = true;
      fetch(`/api/verification?token=${encodeURIComponent(legacyToken)}`)
        .then(async (res) => {
          const data = await res.json();
          if (res.ok) {
            setState("verified");
            setTimeout(() => router.push("/login?verified=true"), 1600);
          } else {
            setState("error");
            setErrorMessage(data.error || "Verification link expired.");
          }
        })
        .catch(() => {
          setState("error");
          setErrorMessage("Verification failed. Please enter your code.");
        });
    }
  }, [legacyToken, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const submitCode = useCallback(
    async (code: string) => {
      if (!email.trim()) {
        setState("error");
        setErrorMessage("Enter your email address first.");
        return;
      }

      setState("submitting");
      setErrorMessage("");

      try {
        const res = await fetch("/api/verification", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), otp: code }),
        });
        const data = await res.json();

        if (res.ok) {
          setState("verified");
          setTimeout(() => {
            router.push("/login?verified=true");
          }, 1500);
        } else {
          setState("error");
          setErrorMessage(data.error || "Invalid code. Please try again.");
          setTimeout(() => {
            setDigits(["", "", "", "", "", ""]);
            setFocusedIndex(0);
            inputsRef.current[0]?.focus();
          }, 420);
        }
      } catch {
        setState("error");
        setErrorMessage("Something went wrong. Please try again.");
      }
    },
    [email, router]
  );

  const handleDigitChange = (index: number, raw: string) => {
    if (state === "submitting" || state === "verified") return;
    if (state === "error") setState("idle");

    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    // Handle multi-digit paste or SMS autofill
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setDigits(next);
      const nextFocus = Math.min(pasted.length, 5);
      setFocusedIndex(nextFocus);
      inputsRef.current[nextFocus]?.focus();

      if (pasted.length === 6) {
        submitCode(next.join(""));
      }
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < 5) {
      setFocusedIndex(index + 1);
      inputsRef.current[index + 1]?.focus();
    }

    if (next.every((d) => d !== "")) {
      submitCode(next.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (state === "submitting" || state === "verified") return;

    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        setFocusedIndex(index - 1);
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      setFocusedIndex(index - 1);
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      setFocusedIndex(index + 1);
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (!email.trim() || countdown > 0 || isResending) return;
    setIsResending(true);
    setResendNotice("");
    setErrorMessage("");

    try {
      const res = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setResendNotice("New code sent");
        setCountdown(60);
      } else {
        setErrorMessage(data.error || "Could not resend code.");
      }
    } catch {
      setErrorMessage("Could not resend code.");
    } finally {
      setIsResending(false);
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
        </div>

        {/* Concentric Card */}
        <div className="bg-[#1D2244] rounded-[28px] p-6 sm:rounded-[32px] sm:p-8 auth-card-shadow text-center">
          <h2 className="text-2xl font-bold text-[#C9C6D6] tracking-tight">
            Enter the code
          </h2>
          {initialEmail ? (
            <p className="text-[#C9C6D6] text-sm mt-1.5">
              Sent to <span className="text-[#C9C6D6] font-medium">{email}</span>
            </p>
          ) : (
            <div className="mt-4 text-left">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address"
                className="w-full bg-[#161A35] rounded-[12px] px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] text-sm focus:outline-none focus:ring-2 focus:ring-[#C8FF1F]"
              />
            </div>
          )}

          {/* State Visual Area */}
          <div className="my-8 min-h-[72px] flex items-center justify-center">
            {state === "submitting" ? (
              /* Animated morphing 3-dot loader */
              <div className="flex items-center justify-center gap-2.5 py-4" aria-label="Verifying code">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8FF1F] animate-bounce [animation-delay:-0.24s]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8FF1F] animate-bounce [animation-delay:-0.12s]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8FF1F] animate-bounce" />
              </div>
            ) : state === "verified" ? (
              /* Animated checkmark + Verified feedback */
              <div className="flex flex-col items-center gap-2">
                <svg
                  className="w-11 h-11 text-[#C8FF1F]"
                  viewBox="0 0 36 36"
                  fill="none"
                >
                  <path
                    d="M8 18.5L14.8 25.2L28 11"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-otp-digit"
                  />
                </svg>
                <span className="text-sm font-medium text-[#C9C6D6]">
                  Verified
                </span>
              </div>
            ) : (
              /* 6 Borderless High-Contrast OTP Digit Tiles */
              <div
                className={`flex items-center justify-center gap-2 sm:gap-2.5 ${
                  state === "error" ? "animate-otp-shake" : ""
                }`}
              >
                {digits.map((digit, i) => {
                  const isFocused = focusedIndex === i;
                  return (
                    <div
                      key={i}
                      className={`relative w-11 h-14 sm:w-12 sm:h-16 rounded-[12px] otp-tile-shadow transition-all duration-150 flex items-center justify-center ${
                        state === "error"
                          ? "bg-[#2e1627] ring-2 ring-red-400"
                          : isFocused
                          ? "bg-[#252B54] ring-2 ring-[#C8FF1F]"
                          : digit
                          ? "bg-[#252B54]"
                          : "bg-[#101329]"
                      }`}
                    >
                      <input
                        ref={(el) => {
                          inputsRef.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={i === 0 ? "one-time-code" : "off"}
                        maxLength={6}
                        value={digit}
                        aria-label={`Digit ${i + 1}`}
                        autoFocus={i === 0}
                        onFocus={() => setFocusedIndex(i)}
                        onChange={(e) => handleDigitChange(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      {digit ? (
                        <span
                          key={`${i}-${digit}`}
                          className={`font-space-mono text-2xl sm:text-[26px] font-bold animate-otp-digit pointer-events-none select-none ${
                            state === "error" ? "text-red-300" : "text-[#C9C6D6]"
                          }`}
                        >
                          {digit}
                        </span>
                      ) : (
                        <span
                          className={`w-1.5 h-1.5 rounded-full pointer-events-none ${
                            isFocused ? "bg-[#C8FF1F]" : "bg-[#C8FF1F]/25"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {errorMessage && state === "error" && (
            <p className="text-red-300 text-xs mb-4">{errorMessage}</p>
          )}

          {resendNotice && (
            <p className="text-[#C8FF1F] text-xs mb-4">{resendNotice}</p>
          )}

          {/* Quiet footer action */}
          {state !== "verified" && (
            <div className="flex items-center justify-center gap-4 text-xs text-[#9995AD]">
              <button
                type="button"
                onClick={handleResend}
                disabled={countdown > 0 || isResending || !email.trim()}
                className="hover:text-[#C9C6D6] disabled:opacity-50 transition-colors"
              >
                {countdown > 0
                  ? `Resend in ${countdown}s`
                  : isResending
                  ? "Sending..."
                  : "Resend code"}
              </button>
              <span aria-hidden="true">·</span>
              <Link href="/login" className="hover:text-[#C9C6D6] transition-colors">
                Back to login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#101329] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}