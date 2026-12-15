"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";

export function useToastMessage(
  message: string | null,
  type: "error" | "success" = "error",
  duration = 1500,
) {
  useEffect(() => {
    if (!message) return;
    toast[type](message, { duration });
  }, [message, type, duration]);
}
