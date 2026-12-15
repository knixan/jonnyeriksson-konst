import type { Metadata } from "next";
import { Cormorant_Garamond, Lora, WindSong } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { SanityLive } from "@/sanity/lib/live";

import "./globals.css";

const heading = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// Lora: lättläst serif för brödtext (variabel vikt, så ingen weight behövs).
const body = Lora({
  variable: "--font-sans",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const script = WindSong({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Jonny Eriksson | Konst & Prints",
  description:
    "Originalkonstverk och prints av konstnär Jonny Eriksson, Hallsberg.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="sv"
      className={`${heading.variable} ${body.variable} ${script.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster />
        <SanityLive />
      </body>
    </html>
  );
}
