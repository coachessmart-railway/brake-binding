import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Coach | Pneumatic Monitor — Indian Railways",
  description:
    "Indian Railways Smart Coach Brake Binding & Air Brake Pneumatic Diagnostics Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F9FAFC] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
