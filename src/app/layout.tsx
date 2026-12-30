import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { ChatWidget } from "@/components/chat/ChatWidget";

export const metadata: Metadata = {
  title: "Saz Enterprises by Phoenix | Quality Products. Trusted Shopping.",
  description:
    "Discover Super Oil All in One, 100% Organic Natural Vitamin Herbs, and Vintage Paintings. Cash on Delivery in Pakistan & Worldwide Bank Transfer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <StoreProvider>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
          <ChatWidget />
        </StoreProvider>
      </body>
    </html>
  );
}
