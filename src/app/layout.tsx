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
  metadataBase: new URL("https://bcdashboard-ochre.vercel.app"),
  title: "Branded Creations - Dashboard",
  description:
    "Unified studio command center for Branded Creations projects, progress percentages, improvements, Prompt Studio, live Tech & Crypto news, GitHub, and Vercel operations.",
  icons: {
    icon: [
      { url: "/graphics/bc-logo.png", type: "image/png" },
      { url: "/graphics/bc-icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/graphics/bc-icon-192.png",
  },
  openGraph: {
    title: "Branded Creations - Dashboard",
    description:
      "Unified studio command center for Branded Creations — projects, % progress, Prompt Studio, live Tech & Crypto news, GitHub & Vercel ops.",
    images: [
      {
        url: "/graphics/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Branded Creations - Studio Dashboard",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Branded Creations - Dashboard",
    description:
      "Unified studio command center for Branded Creations projects, prompts, live news, GitHub & Vercel ops.",
    images: ["/graphics/og-cover.png"],
  },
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
