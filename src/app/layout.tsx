import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";
import SiteAnalytics from "@/components/SiteAnalytics";

export const metadata: Metadata = {
  title: "Vivek Pathak",
  description: "A full stack developer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} dark h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}

        <SiteAnalytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
