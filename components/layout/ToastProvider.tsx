"use client";

import { Toaster } from "sonner";
import { usePathname } from "next/navigation";

export default function ToastProvider() {
  const pathname = usePathname();
  // the bookshop home gets the paper-theme pill; everything else keeps the original look
  if (pathname === "/shop") {
    return (
      <Toaster
        position="bottom-center"
        theme="dark"
        offset={{ bottom: 28 }}
        mobileOffset={{ bottom: 20 }}
        toastOptions={{ className: "sps-pill", unstyled: false }}
      />
    );
  }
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
