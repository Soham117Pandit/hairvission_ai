import type { Metadata } from "next";
import "@/styles/globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "HairVision AI – Find Your Perfect Hairstyle",
  description: "AI-powered hairstyle recommendation. Upload photos and see realistic transformations before your next haircut.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          {children}
          <Toaster position="top-right" toastOptions={{
            style: { background:"#1e1b18", color:"#fff", border:"1px solid rgba(212,137,30,0.3)", borderRadius:"12px" },
            success: { iconTheme: { primary:"#d4891e", secondary:"#fff" } },
          }} />
        </AuthProvider>
      </body>
    </html>
  );
}
