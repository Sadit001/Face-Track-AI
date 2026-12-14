import type { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AppRuntimeProvider } from "@/hooks/useAppSettings";
import "./globals.css";

export const metadata: Metadata = {
  title: "FaceTrack AI — Facial Intelligence Platform",
  description:
    "Real-time facial detection, multi-face tracking, landmark visualization, and expression analysis workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" className="h-full antialiased">
      <body className="min-h-full bg-canvas text-text-primary">
        <AppRuntimeProvider>
          <DashboardLayout>{children}</DashboardLayout>
        </AppRuntimeProvider>
      </body>
    </html>
  );
}
