import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TownSquare",
  description: "A living world where you can see what everyone is reading",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-[#1a2818] text-white font-mono overflow-hidden">
        {children}
      </body>
    </html>
  );
}
