import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { BRAND } from "@/constants/brand";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const { seo, icons } = BRAND;

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  applicationName: BRAND.name,
  title: { default: seo.title, template: `%s · ${BRAND.name}` },
  description: BRAND.description,
  keywords: [...seo.keywords],
  alternates: { canonical: "/" },
  // /favicon.ico comes from src/app/favicon.ico (file convention); these add the light/dark PNGs.
  icons: {
    icon: [
      { url: icons.faviconLight, type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: icons.faviconDark, type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: { url: icons.apple, sizes: "180x180" },
  },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: BRAND.locale,
    url: "/",
    title: seo.title,
    description: BRAND.description,
    images: [seo.shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: BRAND.description,
    images: [{ url: seo.shareImage.url, alt: seo.shareImage.alt }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND.colors.background },
    { media: "(prefers-color-scheme: dark)", color: BRAND.colors.backgroundDark },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${figtree.variable} ${fraunces.variable} ${geistMono.variable} h-full`}
    >
      <body
        className="min-h-full flex flex-col font-sans"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <Toaster richColors position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
