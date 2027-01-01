import type { Metadata } from "next";
import { Newsreader, Source_Sans_3, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["500", "600", "700"],
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["500"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://hap-installments.vercel.app'),
  alternates: { canonical: "/" },
  title: {
    default: "HAP Installments | Fixed 3 & 6-Month Payments in PH",
    template: "%s | HAP Installments"
  },
  description: "Split tuition, appliances, gadgets, and travel into fixed 3- or 6-month plans at 3% monthly add-on. We pay schools, accredited stores, and travel agencies directly.",
  keywords: [
    "Installment plans",
    "Monthly payments",
    "Tuition payments",
    "Travel installments",
    "Appliance installments",
    "Furniture installments",
    "Gadget installments",
    "Short-term installment assistance",
    "No hidden fees",
    "HAP Installments",
    "Pay monthly for tuition",
    "Pay monthly for appliances",
    "Pay monthly for travel"
  ],
  authors: [{ name: "HAP Installments" }],
  creator: "HAP Installments",
  publisher: "HAP Installments",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://hap-installments.vercel.app",
    title: "HAP Installments | Fixed 3 & 6-Month Payments in PH",
    description: "Fixed 3- or 6-month installment plans for tuition, appliances, gadgets, and travel. Direct remittance to your school, accredited store, or travel agency.",
    siteName: "HAP Installments",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "HAP Installments: 3- and 6-month direct payments for tuition, travel, appliances, furniture, and gadgets",
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "HAP Installments | Fixed 3 & 6-Month Payments in PH",
    description: "Split tuition, travel, appliances, and gadgets into 3 or 6 fixed monthly payments. Direct vendor remittance with clear schedules.",
    images: ["/og-image.jpg"],
    creator: "@hapinstallments",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${sourceSans3.variable} ${ibmPlexMono.variable} font-sans scroll-smooth`}>
      <body className="font-sans antialiased bg-surface-bg text-brand-charcoal overflow-x-clip" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-brand-accent focus:px-4 focus:py-3 focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
