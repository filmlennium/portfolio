// src/app/layout.tsx
import "./globals.css";
import {
  Archivo,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Shippori_Mincho,
} from "next/font/google";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";
import { Analytics } from "@vercel/analytics/react";
import { TransitionProvider } from "../context/TransitionContext";
import KyokaTransition from "../components/ui/KyokaTransition";
import SwordSlashTransition from "../components/ui/SwordSlashTransition";
import EditorialCursor from "../components/ui/EditorialCursor";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const shipporiMincho = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jp",
  display: "swap",
});

export const metadata = {
  title: "Waranthorn Chansawang — Portfolio",
  description:
    "Computer Engineer & Business Analyst bridging technical depth with measurable business impact.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} ${shipporiMincho.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-paper text-ink font-sans antialiased selection:bg-accent selection:text-paper"
      >
        <TransitionProvider>
          <div className="relative flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 pt-16">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
          </div>
          <KyokaTransition />
          <SwordSlashTransition />
          <EditorialCursor />
          <Analytics />
        </TransitionProvider>
      </body>
    </html>
  );
}
