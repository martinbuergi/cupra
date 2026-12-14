import type { Metadata, Viewport } from "next";
import AppShell from "@/components/AppShell";
import { VehicleProvider } from "@/lib/vehicle";
import "./globals.css";

export const metadata: Metadata = {
  title: "My CUPRA App — interactive mock",
  description: "A clickable mock of the My CUPRA companion app with simulated vehicle data.",
  robots: { index: false, follow: false },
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
        <p className="mock-note">Prototype with simulated data. Not affiliated with or endorsed by CUPRA / SEAT S.A.</p>
      </body>
    </html>
  );
}
