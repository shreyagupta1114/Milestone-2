import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "SiteSketch — AI Visual Sitemap Builder",
  description:
    "Plan your website structure visually with an interactive canvas, page notes, templates, and Gemini AI sitemap generation.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen flex flex-col bg-surface text-ink">
        {children}
      </body>
    </html>
  );
}
