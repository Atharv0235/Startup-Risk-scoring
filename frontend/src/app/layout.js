import { Geist, Geist_Mono } from "next/font/google";
import Sidebar from "@/components/layout/Sidebar";
import InteractiveCursor from "@/components/ui/InteractiveCursor";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import LayoutWrapper from "./LayoutWrapper";

export const metadata = {
  title: "RedThread - Startups Lifeline",
  description: "Advanced ML Pipeline & Startup Risk Scorer",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
      </head>
      <LayoutWrapper className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </LayoutWrapper>
    </html>
  );
}
