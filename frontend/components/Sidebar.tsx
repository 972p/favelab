"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, LineChart, HelpCircle, User, LogOut, UserCircle, Shield, Trophy, Crown, Gem } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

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

export default function SidebarWrapper() {
  const { user } = useAuth();
  const pathname = usePathname();
  
  if (!user) return null;
  
  const isAuthPage = pathname === "/login" || pathname === "/register" || pathname === "/verify";
  const isCardPage = pathname.startsWith("/card");
  
  return !isAuthPage && !isCardPage ? <Sidebar /> : null;
}
