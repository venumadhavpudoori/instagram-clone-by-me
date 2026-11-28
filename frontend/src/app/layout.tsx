import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { RightSidebar } from "@/components/RightSidebar";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "InstaClone",
  description: "Instagram clone built with Next.js, Tailwind CSS, FastAPI, and PostgreSQL",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 text-neutral-900 antialiased">
        <AuthProvider>
          <Sidebar />
          <main className="min-h-screen px-4 py-8 md:ml-56">
            <div className="mx-auto flex max-w-5xl items-start justify-center gap-10">
              <div className="min-w-0 flex-1">{children}</div>
              <RightSidebar />
            </div>
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
