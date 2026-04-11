import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { InstanceProvider } from "@/components/InstanceProvider";
import SidebarWrapper from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <head>
        <title>FaveLab Platform</title>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="FaveCard" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#080810" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </head>
      <body className={`${inter.className} bg-slate-950 text-slate-100`}>
        <AuthProvider>
          <InstanceProvider>
            <div className="flex h-screen overflow-hidden">
              <SidebarWrapper />
              
              <main className="flex-1 overflow-y-auto w-full relative">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-fuchsia-600/10 blur-[120px] rounded-full pointer-events-none"></div>
                <div className="absolute bottom-0 left-1/4 w-[600px] h-[400px] bg-pink-600/5 blur-[150px] rounded-full pointer-events-none"></div>
                
                <div className="p-8 lg:p-12 relative z-10 w-full min-h-full">
                    {children}
                </div>
              </main>
            </div>
          </InstanceProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
