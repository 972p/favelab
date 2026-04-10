"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { QRCodeCanvas } from "qrcode.react";
import { Shield, Clock, Activity, Trophy, Wifi, Share } from "lucide-react";

const ROLE_CONFIG: Record<string, { label: string; gradient: string; glow: string; accent: string }> = {
  FREE:  { label: "Apprenti Hacker",  gradient: "from-slate-600 via-slate-700 to-slate-900",   glow: "shadow-slate-500/20",  accent: "#94a3b8" },
  PRO:   { label: "Pro Hacker",       gradient: "from-pink-700 via-fuchsia-800 to-slate-900",   glow: "shadow-pink-500/30",   accent: "#ec4899" },
  VIP:   { label: "Membre VIP",       gradient: "from-fuchsia-700 via-purple-800 to-slate-900", glow: "shadow-fuchsia-500/30", accent: "#c026d3" },
  ADMIN: { label: "Administrateur",   gradient: "from-amber-600 via-orange-700 to-slate-900",   glow: "shadow-amber-500/30",  accent: "#f59e0b" },
};

const BADGE_MAP: Record<string, { emoji: string; label: string }> = {
  uhq: { emoji: "💎", label: "UHQ" }, larp: { emoji: "🎭", label: "LARP" },
  ghost: { emoji: "👻", label: "Ghost" }, elite: { emoji: "⚡", label: "Elite" },
  noob: { emoji: "🌱", label: "Newbie" }, "0day": { emoji: "💣", label: "0day" },
  scriptkid: { emoji: "🖱️", label: "Script Kid" }, oscp: { emoji: "🏅", label: "OSCP" },
  ctf: { emoji: "🚩", label: "CTF Addict" }, anon: { emoji: "🕶️", label: "Anon" },
};

interface UserData { id: number; username: string; role: string; avatar?: string | null; badges?: string | null; }
interface Stats { temps_passe_minutes: number; nombre_outils_utilises: number; sessions_totales: number; }

export default function FaveCardPage() {
  const { id } = useParams();
  const [user, setUser] = useState<UserData | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [shared, setShared] = useState(false);

  const cardUrl = typeof window !== "undefined" ? window.location.href : "";

  useEffect(() => {
    if (!id) return;
    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    Promise.all([
      fetch(`${API}/api/auth/profiles/${id}`),
      fetch(`${API}/api/auth/profiles/${id}/stats`)
    ]).then(async ([uRes, sRes]) => {
      if (uRes.ok) setUser(await uRes.json());
      if (sRes.ok) setStats(await sRes.json());
    }).finally(() => setLoading(false));
  }, [id]);

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: `FaveCard — ${user?.username}`, url: cardUrl });
    } else {
      navigator.clipboard.writeText(cardUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  const role = user?.role || "FREE";
  const config = ROLE_CONFIG[role] || ROLE_CONFIG["FREE"];
  const badges = user?.badges?.split(",").filter(Boolean) || [];
  const hours = Math.floor((stats?.temps_passe_minutes || 0) / 60);
  const minutes = (stats?.temps_passe_minutes || 0) % 60;
  const level = Math.floor((stats?.temps_passe_minutes || 0) / 100) + 1;

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-fuchsia-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return (
    <div className="min-h-screen bg-black flex items-center justify-center text-white text-center p-8">
      <div>
        <p className="text-6xl mb-4">🕵️</p>
        <h1 className="text-2xl font-bold mb-2">Hacker introuvable</h1>
        <p className="text-slate-500 text-sm">Cette FaveCard n'existe pas.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-between py-8 px-4 relative overflow-hidden">
      {/* Background ambiance */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-gradient-to-br ${config.gradient} opacity-20 blur-[120px] rounded-full pointer-events-none`} />

      {/* Top bar */}
      <div className="w-full max-w-sm flex items-center justify-between mb-2 relative z-10">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-fuchsia-400 animate-pulse" />
          <span className="text-[10px] font-black text-fuchsia-400 uppercase tracking-[0.3em]">FaveCard</span>
        </div>
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all text-xs font-bold"
        >
          <Share className="w-3 h-3" />
          {shared ? "Copié !" : "Partager"}
        </button>
      </div>

      {/* ── Main Card ── */}
      <div
        className="w-full max-w-sm cursor-pointer relative z-10"
        style={{ perspective: "1000px" }}
        onClick={() => setFlipped(f => !f)}
      >
        <div
          className="relative transition-all duration-700"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            minHeight: "480px",
          }}
        >
          {/* ─── FRONT ─── */}
          <div
            className="absolute inset-0 rounded-[2.5rem] overflow-hidden"
            style={{ backfaceVisibility: "hidden" }}
          >
            {/* Card gradient background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient}`} />
            
            {/* Noise texture overlay */}
            <div className="absolute inset-0 opacity-[0.03]"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")` }}
            />
            
            {/* Glossy reflection */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent rounded-t-[2.5rem]" />

            {/* Card content */}
            <div className="relative z-10 p-8 flex flex-col h-full min-h-[480px]">
              {/* Top: Logo + NFC chip */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-white/50 text-[10px] font-black uppercase tracking-[0.4em]">FaveLab</p>
                  <p className="text-white/80 text-xs font-bold mt-0.5">Identité Digitale</p>
                </div>
                {/* NFC chip visual */}
                <div className="w-12 h-9 rounded-lg border-2 border-white/20 bg-white/5 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 grid grid-cols-3 gap-0.5 p-1">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="bg-white/10 rounded-sm" />
                    ))}
                  </div>
                </div>
              </div>

              {/* Avatar + Name */}
              <div className="flex items-center gap-4 mb-8">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/20 shadow-xl flex-shrink-0">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-white/10 flex items-center justify-center text-3xl">
                      {user.username?.[0]?.toUpperCase() || "?"}
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight leading-tight">{user.username}</h1>
                  <div
                    className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white/80 border border-white/20"
                    style={{ background: `${config.accent}22` }}
                  >
                    <Shield className="w-2.5 h-2.5" style={{ color: config.accent }} />
                    {config.label}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { icon: <Clock className="w-3.5 h-3.5" />, value: `${hours}h${minutes}m`, label: "Lab" },
                  { icon: <Activity className="w-3.5 h-3.5" />, value: stats?.nombre_outils_utilises || 0, label: "Outils" },
                  { icon: <Trophy className="w-3.5 h-3.5" />, value: `LVL ${level}`, label: "Rang" },
                ].map((s, i) => (
                  <div key={i} className="bg-black/20 rounded-2xl p-3 text-center border border-white/5 backdrop-blur-sm">
                    <div className="flex justify-center mb-1" style={{ color: config.accent }}>{s.icon}</div>
                    <p className="text-white font-black text-sm">{s.value}</p>
                    <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Badges */}
              {badges.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-auto">
                  {badges.slice(0, 4).map(bId => {
                    const b = BADGE_MAP[bId];
                    if (!b) return null;
                    return (
                      <span key={bId} className="px-2.5 py-1 rounded-full bg-black/25 border border-white/10 text-xs text-white/70 font-bold backdrop-blur-sm">
                        {b.emoji} {b.label}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Bottom: ID + tap hint */}
              <div className="flex items-end justify-between mt-6">
                <div>
                  <p className="text-white/20 text-[9px] font-mono uppercase tracking-widest">ID</p>
                  <p className="text-white/40 text-xs font-mono">{String(user.id).padStart(8, '0')}</p>
                </div>
                <p className="text-white/20 text-[9px] font-bold uppercase tracking-widest animate-pulse">
                  Toucher pour retourner →
                </p>
              </div>
            </div>
          </div>

          {/* ─── BACK (QR Code) ─── */}
          <div
            className="absolute inset-0 rounded-[2.5rem] overflow-hidden"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <div className="absolute inset-0 bg-[#0d0d16] border border-white/5" />
            <div className="relative z-10 p-8 flex flex-col items-center justify-center h-full min-h-[480px] gap-6">
              <div>
                <p className="text-white/50 text-xs font-black uppercase tracking-[0.4em] text-center mb-1">Scanner pour accéder</p>
                <p className="text-white font-bold text-center">au profil de {user.username}</p>
              </div>

              <div className="relative group">
                <div className="absolute -inset-3 rounded-3xl blur-xl opacity-40 bg-fuchsia-500/40 group-hover:opacity-60 transition-opacity" />
                <div className="relative bg-white p-5 rounded-3xl shadow-2xl">
                  <QRCodeCanvas value={cardUrl} size={180} level="H" />
                </div>
              </div>

              <div className="text-center space-y-1">
                <p className="text-white/30 text-[10px] font-mono break-all px-4">{cardUrl}</p>
              </div>

              <button
                onClick={(e) => { e.stopPropagation(); setFlipped(false); }}
                className="mt-2 px-5 py-2 rounded-full border border-white/10 text-white/50 text-xs font-bold hover:text-white hover:border-white/30 transition-all"
              >
                ← Retourner la carte
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom hint */}
      <div className="w-full max-w-sm space-y-4 relative z-10 mt-4">
        <div className="bg-white/3 border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-white/30 text-xs font-medium leading-relaxed">
            📱 Ajoute cette page à ton écran d'accueil pour retrouver ta FaveCard instantanément.
          </p>
        </div>

        <div className="flex justify-center">
          <a
            href={`https://lab.favelas.eu/profile/${user.id}`}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white/50 hover:text-white border border-white/5 hover:border-white/20 transition-all"
          >
            Voir le profil complet →
          </a>
        </div>
      </div>
    </div>
  );
}
