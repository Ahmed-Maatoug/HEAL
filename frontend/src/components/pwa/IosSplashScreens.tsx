"use client";

import { useEffect } from "react";

/**
 * iOS Splash Screens Component
 * Dynamically injects apple-touch-startup-image meta tags for iOS devices
 * These meta tags are loaded client-side to avoid SSR hydration issues
 */
export default function IosSplashScreens() {
  useEffect(() => {
    // Only run in browser
    if (typeof window === "undefined") return;

    // Check if already added (avoid duplicates)
    if (document.querySelector('link[rel="apple-touch-startup-image"]')) {
      return;
    }

    // iOS splash screen configurations
    const splashScreens = [
      {
        href: "/splash/iphone-se.webp",
        media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        sizes: "750x1334"
      },
      {
        href: "/splash/iphone-xr.webp",
        media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        sizes: "828x1792"
      },
      {
        href: "/splash/iphone-12.webp",
        media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        sizes: "1170x2532"
      },
      {
        href: "/splash/iphone-12-pro-max.webp",
        media: "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)",
        sizes: "1284x2778"
      },
      {
        href: "/splash/ipad-10.2.webp",
        media: "(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        sizes: "1620x2160"
      },
      {
        href: "/splash/ipad-pro-11.webp",
        media: "(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        sizes: "1668x2388"
      },
      {
        href: "/splash/ipad-pro-12.9.webp",
        media: "(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)",
        sizes: "2048x2732"
      }
    ];

    // Create and append link tags
    const fragment = document.createDocumentFragment();

    splashScreens.forEach(({ href, media, sizes }) => {
      const link = document.createElement("link");
      link.rel = "apple-touch-startup-image";
      link.href = href;
      link.media = media;
      link.setAttribute("sizes", sizes);
      fragment.appendChild(link);
    });

    // Append all at once for better performance
    document.head.appendChild(fragment);

    console.log("✓ iOS splash screens loaded");
  }, []);

  // This component doesn't render anything
  return null;
}
