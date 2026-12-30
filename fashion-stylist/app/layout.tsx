import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thread & Tone — AI Fashion Stylist",
  description: "A personal styling studio for thoughtful outfits, colour combinations and everyday confidence.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
