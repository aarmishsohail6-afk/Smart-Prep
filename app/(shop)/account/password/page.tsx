"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Lock, Eye, EyeOff } from "lucide-react";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function PasswordPage() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setSuccess("");
    setError("");

    const res = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
    });

    const result = await res.json();
    if (res.ok) {
      setSuccess("Password changed successfully!");
      reset();
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsLoading(false);
  };

  const fields = [
    {
      name: "currentPassword" as const,
      label: "Current Password",
      show: showCurrent,
      toggle: () => setShowCurrent(!showCurrent),
    },
    {
      name: "newPassword" as const,
      label: "New Password",
      show: showNew,
      toggle: () => setShowNew(!showNew),
    },
    {
      name: "confirmPassword" as const,
      label: "Confirm New Password",
      show: showConfirm,
      toggle: () => setShowConfirm(!showConfirm),
    },
  ];

  return (
    <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center">
          <Lock className="w-5 h-5 text-[#C8FF1F]" />
        </div>
        <h2 className="text-lg font-bold text-[#C9C6D6]">Change Password</h2>
      </div>

      {success && (
        <div className="mb-4 p-3 bg-[#C8FF1F]/10 border border-[#C8FF1F]/20 rounded-lg">
          <p className="text-[#C8FF1F] text-sm">{success}</p>
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {fields.map(({ name, label, show, toggle }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
              {label}
            </label>
            <div className="relative">
              <input
                {...register(name)}
                type={show ? "text" : "password"}
                className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 pr-12 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] focus:shadow-sps-glow-sm transition-colors"
              />
              <button
                type="button"
                onClick={toggle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C9C6D6] hover:text-[#C9C6D6]"
              >
                {show ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            {errors[name] && (
              <p className="text-red-400 text-xs mt-1">
                {errors[name]?.message}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-3 px-6 rounded-full hover:shadow-sps-glow transition-colors w-full sm:w-auto"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Lock className="w-4 h-4" />
          )}
          Update Password
        </button>
      </form>
    </div>
  );
}