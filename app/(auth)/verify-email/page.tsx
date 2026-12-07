"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import MarginaliaNav from "@/components/auth/MarginaliaNav";
import "@/app/(auth)/auth-marginalia.css";
import { startOrbit } from "./orbit";

type VerifyState = "idle" | "submitting" | "verified" | "error";

const SHELF_BOOKS = [
  { title: "Pakistan Studies", sub: "Paper 1 & 2", color: "#9c4a2f" },
  { title: "Islamiyat 2058", sub: "Primary Texts", color: "#2f6b5e" },
  { title: "Physics 9702", sub: "Mechanics", color: "#4a3d33", lean: true },
  { title: "Math 4024", sub: "Non-Calculator", color: "#3f4b57" },
  { title: "Chemistry", sub: "Physical Notes", color: "#6b4f2a" },
];

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialEmail = searchParams.get("email") || "";
  const legacyToken = searchParams.get("token");

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [state, setState] = useState<VerifyState>(
    legacyToken ? "submitting" : "idle"
  );
  const [bookSpread, setBookSpread] = useState(false);
  const [shake, setShake] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [countdown, setCountdown] = useState(initialEmail ? 60 : 0);
  const [isResending, setIsResending] = useState(false);
  const [resendNotice, setResendNotice] = useState("");

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const hasVerifiedLegacy = useRef(false);
  const codeRef = useRef<HTMLDivElement>(null);

  const triggerVerifiedCelebration = useCallback(() => {
    setState("verified");
    setTimeout(() => setBookSpread(true), 420);
    setTimeout(() => {
      router.push("/login?verified=true");
    }, 2400);
  }, [router]);

  // Legacy token link verification support
  useEffect(() => {
    if (legacyToken && !hasVerifiedLegacy.current) {
      hasVerifiedLegacy.current = true;
      fetch(`/api/verification?token=${encodeURIComponent(legacyToken)}`)
        .then(async (res) => {
          const data = await res.json();
          if (res.ok) {
            triggerVerifiedCelebration();
          } else {
            setState("error");
            setErrorMessage(data.error || "Verification link expired.");
          }
        })
        .catch(() => {
          setState("error");
          setErrorMessage("Verification failed. Enter your 6-digit code below.");
        });
    }
  }, [legacyToken, triggerVerifiedCelebration]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    setTimeout(() => inputsRef.current[0]?.focus(), 350);
  }, []);

  const submitCode = useCallback(
    async (code: string) => {
      if (!email.trim()) {
        setState("error");
        setErrorMessage("Enter your email address first.");
        return;
      }

      setState("submitting");
      setErrorMessage("");
      setShake(false);

      // Tiles orbit while the server checks the code
      const orbit = startOrbit(codeRef.current);

      try {
        const res = await fetch("/api/verification", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), otp: code }),
        });
        const data = await res.json();

        await orbit.settle(res.ok);

        if (res.ok) {
          triggerVerifiedCelebration();
        } else {
          setState("error");
          setShake(true);
          setErrorMessage(
            data.error || "That code doesn't match. Check the email and try again."
          );
          setTimeout(() => {
            setShake(false);
            setDigits(["", "", "", "", "", ""]);
            inputsRef.current[0]?.focus();
          }, 480);
        }
      } catch {
        await orbit.settle(false);
        setState("error");
        setShake(true);
        setErrorMessage("Something went wrong. Please try again.");
      }
    },
    [email, triggerVerifiedCelebration]
  );

  const handleDigitChange = (index: number, raw: string) => {
    if (state === "submitting" || state === "verified") return;
    if (state === "error") {
      setState("idle");
      setErrorMessage("");
    }

    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setDigits(next);
      const focusIdx = Math.min(pasted.length, 5);
      inputsRef.current[focusIdx]?.focus();
      if (pasted.length === 6) {
        submitCode(next.join(""));
      }
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    if (next.every((d) => d !== "")) {
      submitCode(next.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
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
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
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
        setResendNotice("A fresh code is on its way.");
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

  const codeComplete = digits.every((d) => d !== "");

  return (
    <div className="auth-marginalia">
      <MarginaliaNav />

      <main className="m-stage is-verify">
        {/* Left: 3D Marginalia Bookshelf + Opening Book Spread */}
        <section className="m-shelf" aria-hidden="true">
          <div className="m-book-row">
            {SHELF_BOOKS.map((b, i) => (
              <div
                key={i}
                className={`m-slot ${b.lean ? "lean" : ""}`}
                tabIndex={0}
              >
                <div className="m-book" style={{ ["--c" as string]: b.color }}>
                  <div className="face-back" />
                  <div className="face-pages" />
                  <div className="face-spine">{b.title}</div>
                  <div className="face-front">
                    {b.title}
                    <small>{b.sub}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="m-plank" />

          {/* Opening book animation on verification success */}
          <div
            className={`m-open ${state === "verified" ? "on" : ""} ${
              bookSpread ? "spread" : ""
            }`}
          >
            <div className="m-ob">
              <div className="m-ob-page">
                <p>
                  Welcome in. Your account is ready, and the first shelf is
                  waiting for you.
                </p>
              </div>
              <div className="m-ob-cover">
                <div className="m-ob-out">Smart Prep Station</div>
                <div className="m-ob-in">
                  <span>
                    <i>S</i>Ex libris
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: 6-Digit Verification Panel */}
        <section className="w-full max-w-[440px]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (codeComplete) submitCode(digits.join(""));
            }}
            noValidate
          >
            <div className="m-eyebrow">One last step</div>
            <h1 className="m-h1" style={{ fontSize: "clamp(38px, 4.4vw, 58px)" }}>
              Check your <em>inbox</em>.
            </h1>

            {initialEmail ? (
              <p className="mb-6" style={{ color: "var(--dim)" }}>
                We sent a 6-digit code to{" "}
                <b style={{ color: "var(--ink)", fontWeight: 500 }}>{email}</b>.
                Enter it below to open your account.
              </p>
            ) : (
              <div className="mb-4">
                <div className="m-field">
                  <input
                    id="v-mail"
                    type="email"
                    placeholder=" "
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <label htmlFor="v-mail">Email address</label>
                </div>
              </div>
            )}

            <div
              ref={codeRef}
              className={`m-code ${shake ? "shake bad" : ""} ${
                state === "verified" ? "ok" : ""
              }`}
            >
              <svg className="m-orbit-ring" viewBox="-80 -80 160 160" aria-hidden="true">
                <circle r="72" />
              </svg>
              <span className="m-orbit-hub" aria-hidden="true" />
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputsRef.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? "one-time-code" : "off"}
                  maxLength={6}
                  aria-label={`Digit ${idx + 1}`}
                  value={digit}
                  disabled={state === "submitting" || state === "verified"}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={digit ? "filled" : ""}
                />
              ))}
            </div>

            {errorMessage && (
              <p className="m-msg mb-3" role="alert">
                {errorMessage}
              </p>
            )}

            {resendNotice && (
              <p
                className="text-xs mb-3"
                style={{ color: "var(--accent)" }}
                role="status"
              >
                {resendNotice}
              </p>
            )}

            {state !== "verified" ? (
              <>
                <button
                  type="submit"
                  className="m-btn wide"
                  disabled={!codeComplete || state === "submitting"}
                >
                  {state === "submitting" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying code…
                    </>
                  ) : (
                    "Verify email"
                  )}
                </button>

                <p className="m-alt leading-relaxed">
                  {countdown > 0 ? (
                    <span>
                      Didn&apos;t get it? Resend in{" "}
                      <b className="font-medium tabular-nums">{countdown}</b>s
                    </span>
                  ) : (
                    <>
                      Didn&apos;t get it?{" "}
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={isResending}
                        className="m-link"
                      >
                        {isResending ? "Sending…" : "Send a new code"}
                      </button>
                    </>
                  )}
                  <br />
                  Wrong address?{" "}
                  <Link href="/register" className="m-link">
                    Change email
                  </Link>
                </p>
              </>
            ) : (
              <div className="mt-6">
                <div className="m-eyebrow">Verified</div>
                <p
                  className="my-2 text-[28px] italic font-light leading-[1.15]"
                  style={{ fontFamily: "var(--serif)" }}
                >
                  You&apos;re in. Welcome to the shop.
                </p>
                <Link href="/login?verified=true" className="m-btn mt-3">
                  Continue to sign in
                </Link>
              </div>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: "#f3ede3", color: "#9c4a2f" }}
        >
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
