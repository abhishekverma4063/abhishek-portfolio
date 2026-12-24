import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { profile } from "@/data/portfolio";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#070609",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: `${profile.fullName} | ${profile.headline}`,
    template: `%s | ${profile.brandName}`,
  },
  description: profile.tagline,
  keywords: [
    "Abhishek Verma",
    "Java Full-Stack Developer",
    "Spring Boot",
    "Next.js",
    "TypeScript",
    "React",
    "PostgreSQL",
    "Redis",
    "WebSockets",
    "Docker",
    "Software Engineer Portfolio",
    "Noida",
  ],
  authors: [{ name: profile.fullName, url: profile.social.github }],
  creator: profile.fullName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: profile.siteUrl,
    siteName: `${profile.brandName} Portfolio`,
    title: `${profile.fullName} — ${profile.headline}`,
    description: profile.tagline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.fullName} — ${profile.headline}`,
    description: profile.tagline,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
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
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#070609] font-sans text-[#f4f4f5] antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
