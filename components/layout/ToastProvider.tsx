"use client";

import { Toaster } from "sonner";

export default function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      theme="dark"
      toastOptions={{
        style: {
          background: "#1D2244",
          border: "1px solid rgba(201, 198, 214, 0.18)",
          color: "#C9C6D6",
          boxShadow: "0 8px 24px rgba(8, 10, 24, 0.45)",
        },
      }}
    />
  );
}