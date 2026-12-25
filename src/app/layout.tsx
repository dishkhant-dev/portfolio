import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

export const metadata: Metadata = {
  title: "Dish Khant, full stack developer",
  description:
    "Dish Khant is a full stack developer in Rajkot, Gujarat, who builds web apps with Next.js, React and TypeScript. Experience, skills, projects and contact.",
};

export const viewport: Viewport = { themeColor: "#0b0d11", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
