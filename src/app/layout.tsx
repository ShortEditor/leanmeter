import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Leanmeter: right-size your LLM spend",
    template: "%s | Leanmeter",
  },
  description:
    "Describe your LLM workload and see what it costs today, which cheaper model still does the job, and what prompt caching and batch pricing would save you.",
  applicationName: "Leanmeter",
  openGraph: {
    type: "website",
    siteName: "Leanmeter",
    title: "Leanmeter: right-size your LLM spend",
    description:
      "A free cost breakdown for any LLM workload: what you spend now, which cheaper model fits, and what caching and batch would save.",
    url: siteUrl,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
