"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  User, Shield, Calendar, Terminal, Zap, Star, 
  Clock, Activity, Trophy, ChevronLeft, Crown, Gem
} from "lucide-react";
import Link from "next/link";

interface PublicUser {
  id: number;
  username: string;
  role: string;
  avatar?: string | null;
  badges?: string | null;
  created_at: string;
}

interface PublicStats {
  temps_passe_minutes: number;
  nombre_outils_utilises: number;
  sessions_totales: number;
}

const ROLE_STYLES: Record<string, { label: string; color: string; icon: any }> = {
  Gratuit:    { label: "Apprenti",   color: "from-slate-500 to-slate-400",   icon: Terminal },
  Pro:        { label: "Pro Hacker", color: "from-pink-500 to-fuchsia-400",  icon: Zap },
  Entreprise: { label: "Elite",      color: "from-amber-500 to-orange-400", icon: Star },
  VIP:        { label: "VIP",        color: "from-fuchsia-600 to-rose-600", icon: Gem },
  Admin:      { label: "Admin",      color: "from-yellow-400 via-amber-500 to-orange-600", icon: Crown },
};

const BADGE_MAP: Record<string, { label: string; emoji: string; color: string }> = {
  uhq:     { label: "UHQ",        emoji: "💎", color: "from-cyan-500 to-blue-500" },
  larp:    { label: "LARP",       emoji: "🎭", color: "from-purple-500 to-pink-500" },
  ghost:   { label: "Ghost",      emoji: "👻", color: "from-slate-400 to-slate-600" },
  elite:   { label: "Elite",      emoji: "⚡", color: "from-yellow-400 to-orange-500" },
  noob:    { label: "Newbie",     emoji: "🌱", color: "from-green-400 to-teal-500" },
  "0day":  { label: "0day",       emoji: "💣", color: "from-red-500 to-rose-600" },
  scriptkid: { label: "Script Kid", emoji: "🖱️", color: "from-indigo-400 to-violet-500" },
  oscp:    { label: "OSCP",       emoji: "🏅", color: "from-amber-400 to-orange-400" },
  ctf:     { label: "CTF Addict", emoji: "🚩", color: "from-blue-400 to-indigo-500" },
  anon:    { label: "Anon",       emoji: "🕶️", color: "from-gray-500 to-gray-700" },
};

export default function PublicProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [userData, setUserData] = useState<PublicUser | null>(null);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const [userRes, statsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/profiles/${id}`),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/profiles/${id}/stats`)
      ]);
      
      if (userRes.ok) setUserData(await userRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err) {
      console.error("Failed to fetch public profile", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!userData) return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-bold text-white mb-4">Utilisateur introuvable</h2>
      <button onClick={() => router.back()} className="text-pink-400 hover:text-pink-300 flex items-center gap-2 mx-auto">
        <ChevronLeft className="w-5 h-5" /> Retourner
      </button>
    </div>
  );

  const roleStyle = ROLE_STYLES[userData.role] || ROLE_STYLES["Gratuit"];
  const RoleIcon = roleStyle.icon;
  const badges = userData.badges ? userData.badges.split(",") : [];

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors group"
      >
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Retour au laboratoire
      </button>

      {/* Header Profile Card */}
      <div className="glass-panel p-8 rounded-[2.5rem] border border-slate-800/50 relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${roleStyle.color} opacity-5 blur-[100px] pointer-events-none`}></div>
        
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
          {/* Avatar Area */}
          <div className="relative">
            <div className={`w-32 h-32 rounded-[2rem] p-1 bg-gradient-to-br ${roleStyle.color}`}>
              <div className="w-full h-full rounded-[1.8rem] bg-slate-900 flex items-center justify-center overflow-hidden border-4 border-slate-900 shadow-2xl">
                {userData.avatar ? (
                  <img src={userData.avatar} alt={userData.username} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-slate-700" />
                )}
              </div>
            </div>
            {userData.role === "Admin" && (
              <div className="absolute -top-3 -right-3 w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-600 rounded-full flex items-center justify-center shadow-lg transform rotate-12 ring-4 ring-slate-950">
                <Crown className="w-5 h-5 text-white" />
              </div>
            )}
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div>
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                <h1 className="text-4xl font-black text-white tracking-tight">{userData.username}</h1>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r ${roleStyle.color} text-white text-xs font-black uppercase tracking-widest shadow-lg self-center md:self-auto`}>
                  <RoleIcon className={`w-3 h-3 ${userData.role === 'Admin' ? 'animate-pulse' : ''}`} />
                  {roleStyle.label}
                </div>
              </div>
              <p className="text-slate-500 flex items-center justify-center md:justify-start gap-2 text-sm mt-1">
                <Shield className="w-4 h-4 text-fuchsia-500" />
                System Profile #{userData.id}
              </p>
            </div>

            {/* Badges Display */}
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
              {badges.map(bId => {
                const b = BADGE_MAP[bId];
                if (!b) return null;
                return (
                  <div key={bId} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r ${b.color} text-white text-sm font-bold shadow-md hover:scale-105 transition-transform cursor-default`} title={b.label}>
                    <span className="text-lg">{b.emoji}</span>
                    <span>{b.label}</span>
                  </div>
                );
              })}
              {badges.length === 0 && <p className="text-slate-600 italic text-sm">Aucun badge de distinction...</p>}
            </div>
          </div>
        </div>
      </div>
      
      <div className="md:hidden flex justify-center pb-2">
         <div className="px-5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2 shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            FaveCard Active
         </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-pink-500/10 hover:border-pink-500/20 transition-all group">
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-pink-500/10 rounded-2xl text-pink-400 group-hover:scale-110 transition-transform">
                    <Clock className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-400 uppercase text-xs tracking-widest">Temps de Lab</h4>
            </div>
            <p className="text-3xl font-black text-white">
                {Math.floor((stats?.temps_passe_minutes || 0) / 60)}h {(stats?.temps_passe_minutes || 0) % 60}m
            </p>
            <p className="text-xs text-slate-500 mt-2 font-medium">Accumulé sur {stats?.sessions_totales} sessions</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-fuchsia-500/10 hover:border-fuchsia-500/20 transition-all group">
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-fuchsia-500/10 rounded-2xl text-fuchsia-400 group-hover:scale-110 transition-transform">
                    <Activity className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-400 uppercase text-xs tracking-widest">Outils Maîtrisés</h4>
            </div>
            <p className="text-3xl font-black text-white">{stats?.nombre_outils_utilises}</p>
            <p className="text-xs text-slate-500 mt-2 font-medium">Techniques de pentest différentes</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 hover:border-purple-500/20 transition-all group overflow-hidden relative">
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-400 group-hover:scale-110 transition-transform">
                    <Trophy className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-400 uppercase text-xs tracking-widest">Niveau Global</h4>
            </div>
            <div className="flex items-end gap-2">
                <p className="text-3xl font-black text-white">LVL {Math.floor((stats?.temps_passe_minutes || 0) / 100) + 1}</p>
                <div className="flex gap-0.5 mb-1.5">
                    {[1,2,3,4,5].map(i => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 3 ? 'bg-pink-500 shadow-[0_0_8px_#ec4899]' : 'bg-slate-800'}`}></div>
                    ))}
                </div>
            </div>
            <div className="absolute -bottom-2 -right-2 opacity-5">
                 <Shield className="w-24 h-24" />
            </div>
        </div>
      </div>

      {/* Achievement Section */}
      <div className="glass-panel p-8 rounded-[2rem] border border-slate-800/50">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <Rocket className="w-6 h-6 text-pink-400" />
            Dernières Activités
        </h3>
        <div className="space-y-4 text-slate-500 italic text-sm">
            {stats && stats.sessions_totales > 0 ? (
                <p>Cet utilisateur a récemment complété une session de laboratoire Kali Linux de {stats.temps_passe_minutes} minutes.</p>
            ) : (
                <p>Aucune activité récente enregistrée pour ce hacker.</p>
            )}
        </div>
      </div>
    </div>
  );
}

function Rocket(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-5c1.62-2.2 5-3 5-3" />
      <path d="M12 15v5s3.03-.55 5-2c2.2-1.62 3-5 3-5" />
    </svg>
  );
}
