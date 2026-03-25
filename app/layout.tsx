import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChefDash",
  description: "Manage your dishes and recipes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <header className="site-header">
          <div className="site-header__inner">
            <Link href="/" className="site-logo">
              <span className="site-logo__icon">👨‍🍳</span>
              <span className="site-logo__text">ChefDash</span>
            </Link>
            <nav className="site-nav">
              <Link href="/dishes" className="site-nav__link">
                Dishes
              </Link>
              <Link href="/dishes/new" className="site-nav__link site-nav__link--cta">
                + New Dish
              </Link>
            </nav>
          </div>
        </header>
        <main className="site-main">{children}</main>
      </body>
    </html>
  );
}
