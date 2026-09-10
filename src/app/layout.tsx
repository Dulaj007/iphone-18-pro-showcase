import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { ReactNode } from "react";

const font = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-ip18", display: "swap" });

export const metadata: Metadata = {
  title: "iPhone 18 Pro in 3D",
  description:
    "An independent 3D design study of iPhone 18 Pro: open the six-blade aperture, take the A20 Pro apart and recolour the page with every finish.",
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
