"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Terminal, LineChart, HelpCircle, User, LogOut, UserCircle, Shield, Trophy, Crown, Gem } from "lucide-react";
import { AuthProvider, useAuth } from "@/components/AuthProvider";
import { InstanceProvider } from "@/components/InstanceProvider";
import { usePathname } from "next/navigation";

const inter = { className: "font-sans" };

function NavLink({ href, icon, label, pathname }: { href: string; icon: React.ReactNode; label: string; pathname: string }) {
  const isActive = pathname === href;
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        isActive
          ? "bg-pink-500/10 text-pink-400 border border-pink-500/20 shadow-[0_0_15px_rgba(236,72,153,0.1)]"
          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </Link>
  );
}

function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  
  if (!user) return null;

  const isAdmin = user.role === "ADMIN";

  return (
    <aside className="w-72 glass-panel border-r border-slate-800/60 flex flex-col p-6 z-20">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2 bg-gradient-to-br from-fuchsia-600 to-pink-500 rounded-xl shadow-lg shadow-pink-500/20">
          <Terminal className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-pink-300">
          FaveLab
        </h1>
      </div>
      
      <nav className="flex-1 space-y-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Menu Principal</p>
        <NavLink href="/" icon={<LineChart className="w-5 h-5" />} label="Dashboard" pathname={pathname} />
        <NavLink href="/tools" icon={<Terminal className="w-5 h-5" />} label="Docs d'Outils" pathname={pathname} />
        <NavLink href="/leaderboard" icon={<Trophy className={`w-5 h-5 text-yellow-500`} />} label="Classement" pathname={pathname} />
        <NavLink href="/profile" icon={<UserCircle className="w-5 h-5" />} label="Mon Profil" pathname={pathname} />
        <NavLink href="/support" icon={<HelpCircle className="w-5 h-5" />} label="Support & Aide" pathname={pathname} />
        
        {isAdmin && (
          <div className="pt-4 border-t border-slate-800/50 mt-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Administration</p>
            <NavLink href="/admin" icon={<Shield className="w-5 h-5 text-fuchsia-400" />} label="Panel Admin" pathname={pathname} />
          </div>
        )}
      </nav>
      
      <div className="mt-auto pt-6 border-t border-slate-800/50">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-800/30 transition-colors group">
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-slate-700">
            {user.avatar ? (
              <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link href="/profile" className="text-sm font-semibold text-slate-200 truncate group-hover:text-white transition-colors">
                {user.username || user.email.split('@')[0]}
              </Link>
              {isAdmin && (
                <span className="px-1.5 py-0.5 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-[8px] font-black uppercase rounded border border-yellow-400/30 flex items-center gap-1 shadow-lg shadow-yellow-500/10">
                  <Crown className="w-2 h-2" /> Admin
                </span>
              )}
              {user.role === "VIP" && (
                <span className="px-1.5 py-0.5 bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white text-[8px] font-black uppercase rounded border border-fuchsia-400/30 flex items-center gap-1 shadow-lg shadow-fuchsia-500/10">
                  <Gem className="w-2 h-2" /> VIP
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">{user.role}</p>
          </div>
          <button
            onClick={(e) => { e.preventDefault(); logout(); }}
            className="p-2 text-slate-400 hover:text-red-400 transition-colors flex-shrink-0"
            title="Se déconnecter"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function SidebarWrapper() {
  const { user } = useAuth();
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isCardPage = pathname.startsWith("/card");
  return !isAuthPage && !isCardPage && user ? <Sidebar /> : null;
}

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

