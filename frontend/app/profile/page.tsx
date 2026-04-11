"use client";

import { useState, useEffect } from "react";
import {
  User, Mail, ShieldCheck, Calendar, Lock, Save,
  AlertCircle, CheckCircle2, Star, Zap, Terminal,
  Pencil, X, Check, Crown, Gem, Smartphone, QrCode, Share2, Copy, Trash2
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { QRCodeCanvas } from "qrcode.react";

// ─── Badge catalogue ───────────────────────────────────────────────
interface BadgeDef {
  id: string;
  label: string;
  emoji: string;
  description: string;
  color: string; // Tailwind gradient classes
}

const ALL_BADGES: BadgeDef[] = [
  { id: "uhq",     label: "UHQ",        emoji: "💎", description: "Ultra High Quality – contenu d'élite", color: "from-cyan-500 to-blue-500" },
  { id: "larp",    label: "LARP",       emoji: "🎭", description: "Live Action Role Player – maître du jeu de rôle", color: "from-purple-500 to-pink-500" },
  { id: "ghost",   label: "Ghost",      emoji: "👻", description: "Fantôme du réseau – non traçable", color: "from-slate-400 to-slate-600" },
  { id: "elite",   label: "Elite",      emoji: "⚡", description: "Hacker d'élite reconnu", color: "from-yellow-400 to-orange-500" },
  { id: "noob",    label: "Newbie",     emoji: "🌱", description: "Tout juste arrivé dans le lab", color: "from-green-400 to-teal-500" },
  { id: "0day",    label: "0day",       emoji: "💣", description: "Chasseur de vulnérabilités zero-day", color: "from-red-500 to-rose-600" },
  { id: "scriptkid", label: "Script Kid", emoji: "🖱️", description: "Maître des scripts prêts à l'emploi", color: "from-indigo-400 to-violet-500" },
  { id: "oscp",    label: "OSCP",       emoji: "🏅", description: "Certifié Offensive Security", color: "from-amber-400 to-orange-400" },
  { id: "ctf",     label: "CTF Addict", emoji: "🚩", description: "Fou des Capture The Flag", color: "from-blue-400 to-indigo-500" },
  { id: "anon",    label: "Anon",       emoji: "🕶️", description: "Anonyme par essence", color: "from-gray-500 to-gray-700" },
];

const ROLE_BADGES: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  FREE:       { label: "Plan Gratuit",   color: "from-slate-500 to-slate-400",   icon: <Terminal className="w-4 h-4" /> },
  PRO:        { label: "Plan Pro",       color: "from-pink-500 to-fuchsia-400",  icon: <Zap className="w-4 h-4" /> },
  ENTERPRISE: { label: "Plan Entreprise", color: "from-amber-500 to-orange-400", icon: <Star className="w-4 h-4" /> },
  VIP:        { label: "Membre VIP",      color: "from-fuchsia-600 to-rose-600", icon: <Gem className="w-4 h-4 text-white" /> },
  ADMIN:      { label: "Administrateur", color: "from-yellow-400 via-amber-500 to-orange-600", icon: <Crown className="w-4 h-4 text-white animate-pulse" /> },
};

function StatusAlert({ status }: { status: { type: "success" | "error"; msg: string } }) {
  return (
    <div className={`mt-3 flex items-center gap-2 p-3 rounded-lg text-sm ${
      status.type === "success"
        ? "bg-green-500/10 border border-green-500/30 text-green-400"
        : "bg-red-500/10 border border-red-500/30 text-red-400"
    }`}>
      {status.type === "success"
        ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
        : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
      {status.msg}
    </div>
  );
}

export default function ProfilePage() {
  const { user, token } = useAuth();

  // ── Pseudo ──────────────────────────────────────────────────────
  const [editingUsername, setEditingUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [usernameLoading, setUsernameLoading] = useState(false);

  // ── Avatar ───────────────────────────────────────────────────────
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || "");
  const [avatarStatus, setAvatarStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);

  // ── Badges ───────────────────────────────────────────────────────
  const [selectedBadges, setSelectedBadges] = useState<string[]>([]);
  const [badgeStatus, setBadgeStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [badgeLoading, setBadgeLoading] = useState(false);

  // ── Password ─────────────────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwStatus, setPwStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [pwLoading, setPwLoading] = useState(false);

  // ── 2FA ──────────────────────────────────────────────────────────
  const [show2FADialog, setShow2FADialog] = useState(false);
  const [twoFactorStep, setTwoFactorStep] = useState<"setup" | "verify">("setup");
  const [twoFactorData, setTwoFactorData] = useState<{ secret: string; uri: string } | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [twoFactorStatus, setTwoFactorStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setUsernameInput(user.username || "");
      setAvatarUrl(user.avatar || "");
      setSelectedBadges(user.badges ? user.badges.split(",").filter(Boolean) : []);
    }
  }, [user]);

  if (!user) return null;

  const displayName = user.username || user.email.split("@")[0];
  const badge = ROLE_BADGES[user.role] ?? ROLE_BADGES["Gratuit"];

  const patch = async (body: object) =>
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });

  // ── 2FA Logic ────────────────────────────────────────────────────
  const start2FASetup = async () => {
    setTwoFactorLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/2fa/setup`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setTwoFactorData(await res.json());
        setTwoFactorStep("setup");
        setShow2FADialog(true);
      }
    } catch (err) { console.error(err); }
    finally { setTwoFactorLoading(false); }
  };

  const confirm2FA = async () => {
    setTwoFactorLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/2fa/enable`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: twoFactorCode })
      });
      if (res.ok) {
        setTwoFactorStatus({ type: "success", msg: "A2F activée !" });
        setTimeout(() => { setShow2FADialog(false); window.location.reload(); }, 1500);
      } else {
        setTwoFactorStatus({ type: "error", msg: "Code invalide" });
      }
    } catch (err) { setTwoFactorStatus({ type: "error", msg: "Erreur serveur" }); }
    finally { setTwoFactorLoading(false); }
  };

  const disable2FA = async () => {
    const code = prompt("Veuillez entrer votre code A2F pour désactiver :");
    if (!code) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/2fa/disable`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code })
      });
      if (res.ok) window.location.reload();
    } catch (err) { alert("Erreur lors de la désactivation"); }
  };

  // ── Handlers ─────────────────────────────────────────────────────
  const saveUsername = async () => {
    if (!usernameInput.trim()) return;
    setUsernameLoading(true);
    setUsernameStatus(null);
    try {
      const res = await patch({ username: usernameInput.trim() });
      if (res.ok) {
        setUsernameStatus({ type: "success", msg: "Pseudo mis à jour !" });
        setEditingUsername(false);
      } else {
        const err = await res.json();
        const errorMsg = Array.isArray(err.detail) ? err.detail[0].msg : (err.detail || "Erreur");
        setUsernameStatus({ type: "error", msg: errorMsg });
      }
    } catch { setUsernameStatus({ type: "error", msg: "Erreur de connexion" }); }
    finally { setUsernameLoading(false); }
  };

  const saveAvatar = async (e: React.FormEvent) => {
    e.preventDefault();
    setAvatarLoading(true); setAvatarStatus(null);
    try {
      const res = await patch({ avatar: avatarUrl });
      if (res.ok) setAvatarStatus({ type: "success", msg: "Avatar mis à jour !" });
      else setAvatarStatus({ type: "error", msg: "Erreur lors de la mise à jour" });
    } catch { setAvatarStatus({ type: "error", msg: "Erreur de connexion" }); }
    finally { setAvatarLoading(false); }
  };

  const saveBadges = async () => {
    setBadgeLoading(true); setBadgeStatus(null);
    try {
      const res = await patch({ badges: selectedBadges.join(",") });
      if (res.ok) setBadgeStatus({ type: "success", msg: "Badges sauvegardés !" });
      else setBadgeStatus({ type: "error", msg: "Erreur lors de la sauvegarde" });
    } catch { setBadgeStatus({ type: "error", msg: "Erreur de connexion" }); }
    finally { setBadgeLoading(false); }
  };

  const toggleBadge = (id: string) => {
    setSelectedBadges(prev =>
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault(); setPwStatus(null);
    if (newPassword !== confirmPassword) {
      setPwStatus({ type: "error", msg: "Les mots de passe ne correspondent pas" }); return;
    }
    setPwLoading(true);
    try {
      const res = await patch({ current_password: currentPassword, new_password: newPassword });
      if (res.ok) {
        setPwStatus({ type: "success", msg: "Mot de passe mis à jour !" });
        setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      } else {
        const err = await res.json();
        const errorMsg = Array.isArray(err.detail) ? err.detail[0].msg : (err.detail || "Erreur");
        setPwStatus({ type: "error", msg: errorMsg });
      }
    } catch { setPwStatus({ type: "error", msg: "Erreur de connexion" }); }
    finally { setPwLoading(false); }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* ── Header ── */}
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-1">Mon Profil</h2>
        <p className="text-slate-400">Personnalisez votre identité sur FaveLab.</p>
      </header>

      {/* ── Profile card ── */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar"
                className="w-20 h-20 rounded-2xl object-cover ring-2 ring-pink-500/30"
                onError={(e) => (e.currentTarget.style.display = "none")} />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/20">
                <User className="w-10 h-10 text-white" />
              </div>
            )}
          </div>

          {/* Name + email + badges */}
          <div className="flex-1 min-w-0">
            {/* Pseudo éditable */}
            <div className="flex items-center gap-2 mb-1">
              {editingUsername ? (
                <div className="flex items-center gap-2">
                  <input
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveUsername()}
                    autoFocus
                    className="bg-slate-900 border border-blue-500/50 rounded-lg px-3 py-1 text-white text-xl font-bold focus:outline-none focus:ring-1 focus:ring-blue-500 w-48"
                    placeholder="Votre pseudo"
                  />
                  <button onClick={saveUsername} disabled={usernameLoading}
                    className="p-1.5 rounded-lg bg-pink-500/20 text-pink-400 hover:bg-pink-500/40 transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => { setEditingUsername(false); setUsernameStatus(null); }}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-bold text-white truncate">{displayName}</h3>
                  <button onClick={() => setEditingUsername(true)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-pink-400 hover:bg-pink-500/10 transition-all"
                    title="Changer le pseudo">
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            {usernameStatus && !editingUsername && <StatusAlert status={usernameStatus} />}


            {/* Badges actifs affichés */}
            <div className="flex flex-wrap gap-2">
              {selectedBadges.length === 0 && (
                <span className="text-slate-600 text-xs italic">Aucun badge sélectionné</span>
              )}
              {selectedBadges.map(id => {
                const b = ALL_BADGES.find(x => x.id === id);
                if (!b) return null;
                return (
                  <span key={id} className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r ${b.color} text-white text-xs font-semibold shadow-sm`}>
                    {b.emoji} {b.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Role badge */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${badge.color} text-white text-sm font-semibold shadow-lg flex-shrink-0 self-start`}>
            {badge.icon} {badge.label}
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: <ShieldCheck className="w-5 h-5 text-green-400" />, label: "Statut", value: "Actif", color: "text-green-400" },
          { icon: <Calendar className="w-5 h-5 text-pink-400" />, label: "Membre depuis", value: "2026", color: "text-pink-400" },
          { icon: <Terminal className="w-5 h-5 text-fuchsia-400" />, label: "Plan", value: user.role, color: "text-fuchsia-400" },
        ].map((stat) => (
          <div key={stat.label} className="glass-panel rounded-xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-wider">
              {stat.icon} {stat.label}
            </div>
            <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* ── Badge picker ── */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h4 className="text-lg font-semibold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400" />
            Mes Badges
          </h4>
          <button onClick={saveBadges} disabled={badgeLoading}
            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
            <Save className="w-4 h-4" />
            {badgeLoading ? "Sauvegarde..." : "Sauvegarder"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ALL_BADGES.map(b => {
            const active = selectedBadges.includes(b.id);
            return (
              <button
                key={b.id}
                onClick={() => toggleBadge(b.id)}
                className={`relative flex flex-col items-start gap-1.5 p-4 rounded-xl border text-left transition-all ${
                  active
                    ? "border-transparent ring-2 ring-white/20 bg-gradient-to-br " + b.color
                    : "border-slate-700/60 bg-slate-900/40 hover:border-slate-600 hover:bg-slate-800/50"
                }`}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="text-xl">{b.emoji}</span>
                  <span className={`font-bold text-sm ${active ? "text-white" : "text-slate-200"}`}>{b.label}</span>
                  {active && (
                    <span className="ml-auto w-4 h-4 rounded-full bg-white/30 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </span>
                  )}
                </div>
                <p className={`text-xs leading-snug ${active ? "text-white/80" : "text-slate-500"}`}>{b.description}</p>
              </button>
            );
          })}
        </div>
        {badgeStatus && <StatusAlert status={badgeStatus} />}
      </div>

      {/* ── Avatar ── */}
      <div className="glass-panel rounded-2xl p-6">
        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-purple-400" /> URL de l'avatar
        </h4>
        <form onSubmit={saveAvatar} className="flex gap-3">
          <input type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://exemple.com/avatar.png"
            className="flex-1 bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all" />
          <button type="submit" disabled={avatarLoading}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-500 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
            <Save className="w-4 h-4" /> {avatarLoading ? "Sauvegarde..." : "Sauvegarder"}
          </button>
        </form>
        {avatarStatus && <StatusAlert status={avatarStatus} />}
      </div>

      {/* ── Password ── */}
      <div className="glass-panel rounded-2xl p-6">
        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-blue-400" /> Changer le mot de passe
        </h4>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">Mot de passe actuel</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
              required placeholder="••••••••"
              className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Nouveau</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                required placeholder="••••••••"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">Confirmer</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                required placeholder="••••••••"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" />
            </div>
          </div>
          {pwStatus && <StatusAlert status={pwStatus} />}
          <button type="submit" disabled={pwLoading}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-fuchsia-600 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50">
            <Save className="w-4 h-4" /> {pwLoading ? "Mise à jour..." : "Mettre à jour"}
          </button>
        </form>
      </div>

      {/* ── Security / 2FA ──────────────────────────────────────────────── */}
      <div className="glass-panel p-8 rounded-[2rem] border border-slate-800/50">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
          <Smartphone className="w-6 h-6 text-pink-400" />
          Sécurité & A2F
        </h3>
        
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className={`p-4 rounded-2xl ${user.two_factor_enabled ? 'bg-green-500/10 text-green-400' : 'bg-slate-800/50 text-slate-500'}`}>
            <ShieldCheck className="w-12 h-12" />
          </div>
          <div className="flex-1 space-y-1">
            <h4 className="text-lg font-bold text-white">Authentification à deux facteurs</h4>
            <p className="text-sm text-slate-400">
              {user.two_factor_enabled 
                ? "Votre compte est protégé par A2F (TOTP)." 
                : "Activez l'A2F pour sécuriser vos accès avec une application comme Google Authenticator."}
            </p>
          </div>
          <button 
            onClick={user.two_factor_enabled ? disable2FA : start2FASetup}
            className={`px-6 py-2.5 rounded-xl font-bold transition-all ${
              user.two_factor_enabled 
                ? "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white" 
                : "bg-pink-600 hover:bg-pink-500 text-white shadow-lg shadow-pink-500/20"
            }`}
          >
            {user.two_factor_enabled ? "Désactiver" : "Activer l'A2F"}
          </button>
        </div>

        {/* 2FA Setup Dialog */}
        {show2FADialog && twoFactorData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="glass-panel max-w-sm w-full p-8 rounded-[2.5rem] border-pink-500/30 shadow-2xl space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-white">Configuration A2F</h3>
                <button onClick={() => setShow2FADialog(false)} className="text-slate-500 hover:text-white"><X className="w-6 h-6" /></button>
              </div>

              {twoFactorStep === "setup" ? (
                <div className="text-center space-y-6">
                   <p className="text-sm text-slate-400">Scannez ce QR Code avec votre application d'authentification.</p>
                   <div className="bg-white p-4 rounded-3xl inline-block shadow-xl">
                      <QRCodeCanvas value={twoFactorData.uri} size={200} />
                   </div>
                   <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 font-mono text-[10px] text-pink-400 break-all">
                      {twoFactorData.secret}
                   </div>
                   <button onClick={() => setTwoFactorStep("verify")} className="w-full py-3 bg-pink-600 text-white rounded-xl font-bold">
                      J'ai scanné le code
                   </button>
                </div>
              ) : (
                <div className="space-y-6">
                   <p className="text-sm text-slate-400">Entrez le code à 6 chiffres généré par votre application :</p>
                   <input 
                    type="text" 
                    maxLength={6}
                    placeholder="000000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 text-center text-3xl font-black text-pink-400 tracking-[0.5em] focus:border-pink-500 outline-none"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                   />
                   {twoFactorStatus && <StatusAlert status={twoFactorStatus} />}
                   <button onClick={confirm2FA} disabled={twoFactorLoading} className="w-full py-3 bg-fuchsia-600 text-white rounded-xl font-bold shadow-lg">
                      {twoFactorLoading ? "Vérification..." : "Confirmer l'activation"}
                   </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── NFC / FaveCard ────────────────────────────────────────────── */}
      <div className="glass-panel p-8 rounded-[2rem] border border-slate-800/50 bg-gradient-to-br from-fuchsia-600/5 to-pink-500/5">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
          <Share2 className="w-6 h-6 text-fuchsia-400" />
          FaveCard & NFC
        </h3>
        
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          <div className="group relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-600 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative bg-white p-4 rounded-2xl shadow-xl">
               <QRCodeCanvas value={`https://lab.favelas.eu/card/${user.id}`} size={140} />
            </div>
          </div>

          <div className="flex-1 space-y-4 text-center lg:text-left">
            <div>
              <h4 className="text-lg font-bold text-white">Votre Identité Digitale</h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                Utilisez ce lien pour configurer votre **carte NFC** ou partagez-le directement. 
                Il redirige vers vos stats en temps réel.
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 font-mono text-xs text-slate-500">
                lab.favelas.eu/card/{user.id}
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`https://lab.favelas.eu/card/${user.id}`);
                  alert("Lien NFC copié !");
                }}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all"
              >
                <Copy className="w-4 h-4" /> Copier le lien NFC
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Danger zone ── */}
      <div className="glass-panel rounded-2xl p-6 border border-red-500/20">
        <h4 className="text-lg font-semibold text-red-400 mb-2">Zone de danger</h4>
        <p className="text-slate-400 text-sm mb-4">La suppression de compte est permanente et irréversible.</p>
        <button disabled
          className="px-5 py-2.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 text-sm font-medium cursor-not-allowed opacity-60">
          Supprimer mon compte (bientôt disponible)
        </button>
      </div>
    </div>
  );
}
