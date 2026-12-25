import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Martian_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--mono" });

export const metadata: Metadata = {
  title: "Dish Khant, full stack developer",
  description:
    "Dish Khant is a full stack developer in Rajkot, Gujarat, who builds fast web apps with Next.js, React, Express.js, Node.js and MongoDB. See skills, projects and experience.",
};

export const viewport: Viewport = { themeColor: "#c9ced8", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The 3D world changes the class of the root by itself.
    <html lang="en" className={mono.variable} suppressHydrationWarning>
      <body>
        {children}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
