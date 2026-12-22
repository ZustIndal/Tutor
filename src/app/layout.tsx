import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PlatformProvider } from "@/components/providers/PlatformProvider";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { LazyOverlays } from "@/components/shell/LazyOverlays";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "MentorArc | Dual-Portal Online Teaching Platform",
  description:
    "Production-ready dual-portal online teaching platform for independent tutors and academic teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.className}>
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        <PlatformProvider>
          {children}
          <LazyOverlays />
          <ToastContainer />
        </PlatformProvider>
      </body>
    </html>
  );
}
