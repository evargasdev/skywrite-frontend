"use client";

import dynamic from "next/dynamic";
import { ui } from "@/lib/ui";

const Scanner = dynamic(
  () => import("@yudiel/react-qr-scanner").then((module) => module.Scanner),
  { ssr: false, loading: () => <div className={ui("camera-loading")}>Preparando cámara...</div> },
);

export function QrCamera({
  onScan,
  onError,
}: {
  onScan: (value: string) => void;
  onError: (message: string) => void;
}) {
  return (
    <Scanner
      allowMultiple={false}
      constraints={{ facingMode: "environment" }}
      formats={["qr_code"]}
      onError={(error) => onError(error.message)}
      onScan={(codes) => {
        const code = codes[0]?.rawValue;
        if (code) onScan(code);
      }}
    />
  );
}
