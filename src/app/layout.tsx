import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chevrolet Uzbekistan",
  description: "Chevrolet Uzbekistan — Official Vehicle Showcase & Credit Calculator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
