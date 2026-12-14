import type { Metadata, Viewport } from "next";
import AppShell from "@/components/AppShell";
import { VehicleProvider } from "@/lib/vehicle";
import Script from "next/script";
import { SC_SITE } from "@/lib/sc-config";
import "./globals.css";

export const metadata: Metadata = {
  title: "My CUPRA App — A2UI mock",
  description: "A clickable mock of the My CUPRA companion app whose home screen is authored in AEM and sent as A2UI.",
  robots: { index: false, follow: false },
  other: { "sc:site": SC_SITE },
};

export const viewport: Viewport = {
  themeColor: "#15181e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <VehicleProvider>
          <AppShell>{children}</AppShell>
        </VehicleProvider>
        {/* SC Studio bridge: inert unless the visual editor frames the app */}
        <Script src="https://main--sc-studio--aemxsc.aem.live/bridge.js" strategy="afterInteractive" />
        <p className="mock-note">Prototype with simulated data. Not affiliated with or endorsed by CUPRA / SEAT S.A.</p>
      </body>
    </html>
  );
}
