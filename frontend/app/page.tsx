"use client";

import { useState, useEffect } from "react";
import { Play, Square, Activity, Clock, ShieldCheck, Cpu, Copy, Check as CheckIcon, Eye, EyeOff, BarChart3 as LineChartIcon, ChevronRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useInstance } from "@/components/InstanceProvider";

function CredentialField({ label, value, mono, secret }: { label: string; value: string; mono?: boolean; secret?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(!secret);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-3">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">{label}</p>
      <div className="flex items-center gap-2">
        <span className={`flex-1 text-sm text-white ${mono ? 'font-mono' : ''} truncate`}>
          {shown ? value : '••••••••••••'}
        </span>
        {secret && (
          <button onClick={() => setShown(s => !s)} className="p-1 text-slate-500 hover:text-slate-300 transition-colors">
            {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        )}
        <button onClick={copy} className="p-1 text-slate-500 hover:text-teal-400 transition-colors">
          {copied ? <CheckIcon className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { 
    instanceState, vncUrl, vncPassword, userStats, 
    currentMetrics, performanceHistory, toggleInstance 
  } = useInstance();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header */}
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Aperçu Général</h2>
          <p className="text-slate-400">Bienvenue {user?.username}. Voici les statistiques de vos labos de pentest.</p>
        </div>
        
        {/* Main Action Button */}
        <button 
          onClick={toggleInstance}
          disabled={instanceState === "starting"}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-lg ${
            instanceState === "stopped" 
              ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/25" 
              : instanceState === "starting"
              ? "bg-amber-500 text-amber-950 cursor-not-allowed animate-pulse"
              : "bg-red-500 hover:bg-red-400 text-white shadow-red-500/25"
          }`}
        >
          {instanceState === "stopped" ? <Play className="w-5 h-5 fill-current" /> : instanceState === "starting" ? <Activity className="w-5 h-5 animate-spin" /> : <Square className="w-5 h-5 fill-current" />}
          {instanceState === "stopped" ? "Lancer Kali Linux" : instanceState === "starting" ? "Chargement..." : "Arrêter l'Instance"}
        </button>
      </header>

      {/* URL Display si machine prête */}
      {instanceState === "running" && (
        <div className="glass-panel rounded-2xl p-6 border-l-4 border-l-teal-400 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-teal-300 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Instance Kali Linux Active
          </h3>

          {/* Credentials grid */}
          <div className="grid grid-cols-2 gap-4">
            <CredentialField label="Login KasmVNC" value="kasm_user" mono />
            <CredentialField label="Mot de passe VNC" value={vncPassword} mono secret />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <a
              href={`https://${vncUrl.replace(/^https?:\/\//, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-500 text-white font-semibold hover:bg-teal-400 transition-colors shadow-lg shadow-teal-500/20"
            >
              <ShieldCheck className="w-4 h-4" />
              Ouvrir le Bureau Kali
            </a>
            <p className="text-slate-500 text-xs">
              Si le navigateur bloque l'URL, utilise les identifiants ci-dessus manuellement sur{" "}
              <span className="font-mono text-slate-400">{vncUrl}</span>
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Clock className="w-24 h-24" /></div>
          <p className="text-sm font-medium text-slate-400">Temps Passé (Total)</p>
          <div className="text-4xl font-bold mt-2 text-white">
            {Math.floor(userStats.temps_passe_minutes / 60)}<span className="text-xl text-slate-500 ml-1">h</span> {userStats.temps_passe_minutes % 60}<span className="text-xl text-slate-500 ml-1">m</span>
          </div>
          <p className="text-xs text-teal-400 mt-3 font-medium">Basé sur {userStats.sessions_totales} sessions</p>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Activity className="w-24 h-24" /></div>
          <p className="text-sm font-medium text-slate-400">Outils Lancés</p>
          <p className="text-4xl font-bold mt-2 text-white">{userStats.nombre_outils_utilises}</p>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-4">
            <div className="bg-pink-500 h-1.5 rounded-full" style={{ width: `${userStats.progression_pourcentage}%` }}></div>
          </div>
          <p className="text-xs text-slate-400 mt-2">Progression (Objectif 5h : {userStats.progression_pourcentage}%)</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="glass-panel p-4 rounded-2xl border-pink-500/20 bg-gradient-to-br from-slate-900/80 to-pink-900/10">
            <p className="text-sm font-medium text-slate-400 flex items-center gap-2"><Cpu className="w-4 h-4 text-pink-400"/> Charge Instance (Live)</p>
            <div className="flex items-end gap-3 mt-2">
              <p className="text-2xl font-black text-white">{instanceState === "running" ? currentMetrics.cpu : "0"}%</p>
              <p className="text-xs font-bold text-pink-500 mb-1">CPU</p>
            </div>
          </div>
          <div className="glass-panel p-4 rounded-2xl border-fuchsia-500/20 bg-gradient-to-br from-slate-900/80 to-fuchsia-900/10">
            <p className="text-sm font-medium text-slate-400 flex items-center gap-2"><Activity className="w-4 h-4 text-fuchsia-400"/> Mémoire RAM (Live)</p>
            <div className="flex items-end gap-3 mt-2">
              <p className="text-2xl font-black text-white">{instanceState === "running" ? currentMetrics.ram : "0"}%</p>
              <p className="text-xs font-bold text-fuchsia-500 mb-1">{instanceState === "running" ? currentMetrics.ram_usage_mb : "0"} Go</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Chart & Global Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl h-[400px]">
          <h3 className="text-lg font-bold text-white mb-6">Utilisation des Ressources (Live)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceHistory} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#475569" domain={[0, 100]} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Area type="monotone" dataKey="cpu" stroke="#ec4899" fillOpacity={1} fill="url(#colorCpu)" strokeWidth={3} />
              <Area type="monotone" dataKey="ram" stroke="#9333ea" fillOpacity={1} fill="url(#colorRam)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-yellow-500" />
              TOP Hackers
            </h3>
            <a href="/leaderboard" className="text-xs font-bold text-pink-400 hover:text-pink-300 transition-colors flex items-center gap-1">
              Voir tout <ChevronRight className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {/* On va simuler ou fetcher le leaderboard ici */}
            <LeaderboardPreview />
          </div>
        </div>
      </div>
    </div>
  );
}

function LeaderboardPreview() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/stats/leaderboard`)
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, []);

  return (
    <>
      {data.slice(0, 5).map((entry, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/20 border border-slate-800/50 hover:border-slate-700 transition-all">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
            i === 0 ? 'bg-yellow-500 text-yellow-950' : i === 1 ? 'bg-slate-400 text-slate-950' : i === 2 ? 'bg-orange-500 text-orange-950' : 'bg-slate-800 text-slate-500'
          }`}>
            {i + 1}
          </div>
          <div className="flex-1 min-w-0">
            <Link href={`/profile/${entry.id}`} className="text-sm font-bold text-slate-200 truncate hover:text-pink-400 transition-colors">
              {entry.username}
            </Link>
            <p className="text-[10px] text-slate-500 font-mono">{entry.total_minutes} min de lab</p>
          </div>
          <div className="text-right">
             <div className="text-xs font-black text-teal-400">{entry.tools_used}</div>
             <p className="text-[8px] text-slate-600 uppercase font-black tracking-tighter">Outils</p>
          </div>
        </div>
      ))}
    </>
  );
}
