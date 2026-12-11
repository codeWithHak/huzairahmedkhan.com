import type { Metadata } from "next";
import { Inter, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { VercelAnalytics } from "@/components/VercelAnalytics";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Huzair Ahmed Khan | Claude Connectors and AI Agents",
  description:
    "I build production Claude connectors (MCP servers) and AI agents for software companies and AI agencies. A working demo on day 5. Live in 10 days.",
  keywords: [
    "Huzair Ahmed Khan",
    "Claude connector developer",
    "MCP server developer",
    "Claude MCP connector",
    "remote MCP server",
    "AI agents developer",
    "forward deployed AI engineer",
    "AI engineer Lahore",
    "AI agency partner",
  ],
  authors: [{ name: "Huzair Ahmed Khan" }],
  creator: "Huzair Ahmed Khan",
  publisher: "Huzair Ahmed Khan",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Huzair Ahmed Khan | Claude Connectors and AI Agents",
    description: "Let your customers use your product from inside Claude. A production connector, live in 10 days.",
    type: "website",
    url: SITE_URL,
    siteName: "Huzair Ahmed Khan",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Huzair Ahmed Khan — Claude Connectors and AI Agents",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Huzair Ahmed Khan | Claude Connectors and AI Agents",
    description: "Let your customers use your product from inside Claude. A production connector, live in 10 days.",
    creator: "@HuzairK36769348",
    images: [
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: "Huzair Ahmed Khan — Claude Connectors and AI Agents",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${outfit.variable} ${jetbrainsMono.variable} antialiased`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-[#BFE600] focus:px-4 focus:py-2 focus:text-black focus:outline-none"
        >
          Skip to content
        </a>
        {children}
        <VercelAnalytics />
      </body>
    </html>
  );
}
