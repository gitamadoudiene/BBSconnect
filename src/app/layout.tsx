import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Téléphones et accessoires à Dakar`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["téléphone Dakar", "iPhone Dakar", "Samsung Galaxy Sénégal", "Tecno", "Huawei", "accessoires téléphone", "Balla Business Service"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_SN",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Téléphones et accessoires à Dakar`,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: "/images/banner/iphone17pro-orange.webp", alt: "iPhone 17 Pro chez Balla Business Service" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white font-sans text-ink">{children}</body>
    </html>
  );
}
