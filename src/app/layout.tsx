import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { ReactNode } from "react";

const font = Geist({ subsets: ["latin"], variable: "--font-ip18", display: "swap" });

export const metadata: Metadata = {
  title: "iPhone 18 Pro in 3D",
  description:
    "An independent 3D design study of iPhone 18 Pro: watch the camera come apart, open its aperture, zoom across a valley and turn the phone while it charges.",
  authors: [{ name: "Dulaj" }],
  icons: { icon: "/icons/aperture.svg" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
