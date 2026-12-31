import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neptune Store | Discover. Shop. Sell.",
  description: "Discover great products from independent sellers on Neptune Store.",
  icons: { icon: "/neptune-store-logo.png", apple: "/neptune-store-logo.png" }
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <CartProvider>{children}</CartProvider>
          <ThemeToggle />
        </ThemeProvider>
      </body>
    </html>
  );
}
