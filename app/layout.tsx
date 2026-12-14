import type { Metadata } from "next";
import SidebarShell from "@/components/SidebarShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Growithkeda Motion Review Studio | Precision Animation Feedback",
  description: "Autonomous motion graphics review, voice directive notes, and scene approval platform for Growithkeda agency.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [
      { url: "/icon.png", type: "image/png" },
    ],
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
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,400;1,600;1,700&family=Poppins:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#090A0C] text-[#F0F3F7] antialiased">
        <SidebarShell>{children}</SidebarShell>
      </body>
    </html>
  );
}
