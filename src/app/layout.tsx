import type { Metadata, Viewport } from "next";
import { Hind, Khand } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

/* Both typefaces come from the Indian Type Foundry. */
const khand = Khand({ subsets: ["latin"], weight: ["600", "700"], variable: "--khand" });
const hind = Hind({ subsets: ["latin"], weight: ["400", "600"], variable: "--hind" });

export const metadata: Metadata = {
  title: "Dish Khant, full stack developer",
  description:
    "Dish Khant is a full stack developer in Rajkot, Gujarat, who builds web apps with Next.js, React and TypeScript. Experience, skills, projects and contact.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#22081e" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${khand.variable} ${hind.variable}`}>
      <body>{children}</body>
    </html>
  );
}
