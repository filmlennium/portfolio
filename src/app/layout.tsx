// src/app/layout.tsx
import "@fontsource/archivo/latin-500.css";
import "@fontsource/archivo/latin-600.css";
import "@fontsource/archivo/latin-700.css";
import "@fontsource/archivo/latin-800.css";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/shippori-mincho/500.css";
import "@fontsource/shippori-mincho/700.css";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";
import { Analytics } from "@vercel/analytics/react";
import { TransitionProvider } from "../context/TransitionContext";
import KyokaTransition from "../components/ui/KyokaTransition";
import SwordSlashTransition from "../components/ui/SwordSlashTransition";
import EditorialCursor from "../components/ui/EditorialCursor";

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
    <html lang="en" suppressHydrationWarning>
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
