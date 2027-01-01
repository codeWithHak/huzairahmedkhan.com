import type { Metadata } from "next";
import { Inter, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { VercelAnalytics } from "@/components/VercelAnalytics";
import { tracking } from "@/lib/tracking";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  preload: false,
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Huzair Ahmed Khan | MCP Server and AI Agent Developer",
  description:
    "I build MCP servers and MCP Apps that put your product inside Claude and ChatGPT. I also build AI agents and automation. Based in Lahore, working worldwide.",
  keywords: [
    "Huzair Ahmed Khan",
    "MCP server developer",
    "MCP Apps developer",
    "Model Context Protocol",
    "AI agent developer",
    "RAG",
    "Python",
    "FastAPI",
    "Next.js",
  ],
  authors: [{ name: "Huzair Ahmed Khan" }],
  creator: "Huzair Ahmed Khan",
  publisher: "Huzair Ahmed Khan",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Huzair Ahmed Khan | MCP Server and AI Agent Developer",
    description: "I build MCP servers and MCP Apps that put your product inside Claude and ChatGPT.",
    type: "website",
    url: SITE_URL,
    siteName: "Huzair Ahmed Khan",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Huzair Ahmed Khan — MCP Server and AI Agent Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Huzair Ahmed Khan | MCP Server and AI Agent Developer",
    description: "I build MCP servers and MCP Apps that put your product inside Claude and ChatGPT.",
    creator: "@HuzairK36769348",
    images: [
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: "Huzair Ahmed Khan — MCP Server and AI Agent Developer",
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
        {tracking && <script defer src={tracking.src} data-token={tracking.token} />}
      </body>
    </html>
  );
}
