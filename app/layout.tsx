import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import {
  GeistSerif,
  GeistSerifRegular,
  GeistSerifSquare,
  GeistSerifTriangle,
  GeistSerifHeart,
} from "geist/font/serif";
import { GeistPixel } from "geist/font/pixel/variable";
import {
  GeistPixelSquare,
  GeistPixelGrid,
  GeistPixelCircle,
  GeistPixelTriangle,
  GeistPixelLine,
} from "geist/font/pixel";

import { LandingPressStyles } from "@/components/brand/landing-press";
import { HeliosProvider } from "@/components/helios/HeliosProvider";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { heliosPublicEndpoint } from "@/lib/helios/endpoint";
import { PanelLocaleProvider } from "@/lib/panel/panel-locale";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Filary | Invoices and payments for freelancers",
    template: "Filary | %s",
  },
  description:
    "Filary helps freelancers manage clients, send invoices, and get paid through Stripe.",
};

const geistVariables = [
  GeistSans.variable,
  GeistMono.variable,
  GeistSerif.variable,
  GeistPixel.variable,
  GeistPixelSquare.variable,
  GeistPixelGrid.variable,
  GeistPixelCircle.variable,
  GeistPixelTriangle.variable,
  GeistPixelLine.variable,
  GeistSerifRegular.variable,
  GeistSerifSquare.variable,
  GeistSerifTriangle.variable,
  GeistSerifHeart.variable,
].join(" ");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistVariables} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <LandingPressStyles />
        <AuthProvider>
          <PanelLocaleProvider>
            <HeliosProvider
              apiKey={process.env.NEXT_PUBLIC_HELIOS_KEY}
              endpoint={heliosPublicEndpoint()}
            />
            {children}
          </PanelLocaleProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
