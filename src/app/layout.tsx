import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const comico = localFont({
  src: "./fonts/Comico-Regular.woff2",
  variable: "--font-comico",
  weight: "400",
  style: "normal",
  display: "swap",
  fallback: ["Comic Sans MS", "cursive"],
});

const zodiak = localFont({
  src: "./fonts/Zodiak-Regular.woff2",
  variable: "--font-zodiak",
  weight: "400",
  style: "normal",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const metadata: Metadata = {
  title: "kapan?",
  description: "Find a time everyone can make.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${comico.variable} ${zodiak.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
