import type { Metadata, Viewport } from "next";
import "./globals.css";
import StoreProvider from "@/store/StoreProvider";
import { ThemeProvider } from "@/theme";
import { AppSetup } from "@/components/AppSetup";
import ServiceWorkerUpdateNotification from "@/components/pwa/ServiceWorkerUpdateNotification";
import IosSplashScreens from "@/components/pwa/IosSplashScreens";

export const metadata: Metadata = {
  title: "HEAL - Medical Education Platform",
  description:
    "HEAL - Premium medical education platform for aspiring healthcare professionals",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "HEAL",
  },
  icons: {
    icon: [
      { url: "/heal_logo.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/heal_logo.svg",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0f9d7a" },
    { media: "(prefers-color-scheme: dark)", color: "#2dd4a8" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <StoreProvider>
          <ThemeProvider defaultMode="dark">
            <AppSetup>{children}</AppSetup>
            <ServiceWorkerUpdateNotification />
            <IosSplashScreens />
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
