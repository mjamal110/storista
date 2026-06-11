import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Starry Day Stories",
  description:
    "Turn your child's real day into a magical bedtime story — gentle, poetic, and uniquely theirs.",
  metadataBase: new URL("https://starrydaystories.app"),
  openGraph: {
    title: "Starry Day Stories",
    description: "Turn your child's real day into a magical bedtime story.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✨</text></svg>" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
