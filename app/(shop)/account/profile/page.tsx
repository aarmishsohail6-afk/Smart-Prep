"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save, User } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    fetch("/api/account/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) reset(data.data);
      })
      .finally(() => setIsFetching(false));
  }, [reset]);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setSuccess("");
    setError("");

    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (res.ok) {
      setSuccess("Profile updated successfully!");
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsLoading(false);
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-8 h-8 text-[#C8FF1F] animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-[#1D2244] rounded-2xl border border-[rgba(201,198,214,0.14)] p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#C8FF1F]/10 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-[#C8FF1F]" />
        </div>
        <h2 className="text-lg font-bold text-[#C9C6D6]">Profile Information</h2>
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
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Full Name
          </label>
          <input
            {...register("name")}
            className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] focus:shadow-sps-glow-sm transition-colors"
          />
          {errors.name && (
            <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Phone Number
          </label>
          <input
            {...register("phone")}
            type="tel"
            placeholder="+92 300 1234567"
            className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] focus:shadow-sps-glow-sm transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-3 px-6 rounded-full hover:shadow-sps-glow transition-colors w-full sm:w-auto"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Changes
        </button>
      </form>
    </div>
  );
}