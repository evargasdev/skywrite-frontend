import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Skywrite",
  description: "Skywrite",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full bg-canvas text-ink antialiased scheme-light`}
    >
      <body className="min-h-full flex flex-col bg-[linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)] bg-[length:24px_24px] font-sans selection:bg-signal/20 selection:text-ink">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 1500,
            style: {
              border: "1px solid #d4d4d8",
              borderRadius: "2px",
              color: "#18181b",
              fontFamily: "var(--font-geist-sans)",
            },
            error: {
              iconTheme: { primary: "#b42318", secondary: "#ffffff" },
            },
            success: {
              iconTheme: { primary: "#15803d", secondary: "#ffffff" },
            },
          }}
        />
      </body>
    </html>
  );
}
