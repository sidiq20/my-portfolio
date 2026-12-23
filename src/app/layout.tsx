import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Serif, Space_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { CustomCursor } from "@/components/CustomCursor";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#efe5cf",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://sidiqolasode.vercel.app"),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Sidiq Olasode — Full Stack Developer, AI & Web3",
    template: "%s | Sidiq Olasode",
  },
  description:
    "The Americana Signal edition of Sidiq Olasode's portfolio — an interactive trip through full-stack engineering, AI and Web3. Kick off. Spin the work. Ask the archive.",
  keywords: [
    "Sidiq Olasode",
    "Olasode Sidiq",
    "Full Stack Developer",
    "AI Developer",
    "Web3 Developer",
    "React",
    "Next.js",
    "TypeScript",
    "Portfolio",
    "sidiq20",
    "python",
    "solana",
    "web3",
    "ai",
    "ml",
    "blockchain",
  ],
  authors: [{ name: "Sidiq Olasode" }],
  creator: "Sidiq Olasode",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://sidiqolasode.vercel.app",
    siteName: "Sidiq Olasode",
    title: "Sidiq Olasode — Full Stack Developer, AI & Web3",
    description:
      "An interactive Americana Signal portfolio: full-stack, AI and Web3 work you can spin, explore and question.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sidiq Olasode — Full Stack Developer, AI & Web3",
    description:
      "An interactive Americana Signal portfolio: work you can spin, explore and question.",
    creator: "@tobiscrazy",
  },
  icons: {
    icon: [
      { url: "/football.svg", type: "image/svg+xml" },
      { url: "/football-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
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
    <html
      lang="en"
      className={`${anton.variable} ${instrument.variable} ${spaceMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Sidiq Olasode",
              url: "https://sidiqolasode.vercel.app",
              jobTitle: "Full Stack Developer",
              sameAs: [
                "https://github.com/sidiq20",
                "https://x.com/tobiscrazy",
                "https://www.linkedin.com/in/olasode-sidiq-290a382a6/",
              ],
            }),
          }}
        />
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:bg-ink focus:px-4 focus:py-3 focus:text-cream"
        >
          Skip to work
        </a>
        <CustomCursor />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
