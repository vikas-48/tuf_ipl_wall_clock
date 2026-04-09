import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IPL Wall Calendar",
  description: "Interactive wall calendar with range selection and notes."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
