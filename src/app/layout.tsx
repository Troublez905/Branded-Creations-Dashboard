import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Branded Creations - Dashboard",
  description:
    "Unified studio command center for Branded Creations projects, progress percentages, improvements, Prompt Studio, live Tech & Crypto news, GitHub, and Vercel operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#08090D] text-zinc-100 antialiased selection:bg-[#C6FF00] selection:text-black">
        {children}
      </body>
    </html>
  );
}
