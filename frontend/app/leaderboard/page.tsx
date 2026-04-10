"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  Trophy, Clock, Terminal, User, 
  Crown, Medal, Shield, Search,
  Award, Zap, Rocket, ChevronRight
} from "lucide-react";

interface LeaderboardEntry {
  id: number;
  username: string;
  role: string;
  total_minutes: number;
  tools_used: number;
  sessions_count: number;
  avatar?: string | null;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/stats/leaderboard`);
      if (res.ok) {
        setLeaderboard(await res.json());
      }
    } catch (err) {
      console.error("Failed to fetch leaderboard", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = leaderboard.filter(entry => 
    entry.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/10 rounded-xl">
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white">Classement des Hackers</h2>
          </div>
          <p className="text-slate-400">Les meilleurs élèves de la plateforme classés par temps de pratique.</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            placeholder="Rechercher un hacker..."
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all shadow-lg"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {leaderboard.slice(0, 3).map((entry, index) => (
          <div key={index} className={`relative glass-panel p-8 rounded-3xl border flex flex-col items-center text-center transition-all hover:-translate-y-2 ${
            index === 0 ? 'border-pink-500/30 bg-pink-500/5 order-1 md:order-2 scale-105 shadow-2xl shadow-pink-500/5' : 
            index === 1 ? 'border-slate-300/20 order-2 md:order-1' : 
            'border-fuchsia-500/20 order-3'
          }`}>
            <div className="absolute top-4 right-4 capitalize text-[10px] font-black tracking-widest opacity-20">{entry.role}</div>
            
            <div className="relative mb-6">
              <div className={`w-24 h-24 rounded-full p-1 ${
                index === 0 ? 'bg-gradient-to-tr from-pink-500 to-pink-200' :
                index === 1 ? 'bg-gradient-to-tr from-slate-400 to-slate-200' :
                'bg-gradient-to-tr from-fuchsia-500 to-fuchsia-300'
              }`}>
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden border-4 border-slate-900">
                  {entry.avatar ? (
                    <img src={entry.avatar} alt={entry.username} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-slate-500" />
                  )}
                </div>
              </div>
              <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center border-4 border-slate-900 text-white font-bold ${
                index === 0 ? 'bg-pink-500' : index === 1 ? 'bg-slate-400' : 'bg-fuchsia-600'
              }`}>
                {index + 1}
              </div>
            </div>

            <h3 className="text-xl font-bold text-white mb-1">{entry.username}</h3>
            <div className={`text-[10px] font-bold uppercase tracking-wider mb-4 ${
              entry.role === 'Admin' ? 'text-pink-400' : entry.role === 'VIP' ? 'text-fuchsia-400' : 'text-slate-500'
            }`}>
              {entry.role === 'Admin' && <Shield className="w-3 h-3 inline mr-1" />}
              {entry.role}
            </div>

            <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-slate-800">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black">Temps</p>
                <p className="font-bold text-white">{entry.total_minutes}m</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-black">Outils</p>
                <p className="font-bold text-white">{entry.tools_used}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full List */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-800 bg-slate-900/40">
              <th className="px-6 py-4">Rang</th>
              <th className="px-6 py-4">Utilisateur</th>
              <th className="px-6 py-4">Temps Total</th>
              <th className="px-6 py-4">Outils Lancés</th>
              <th className="px-6 py-4">Sessions</th>
              <th className="px-6 py-4 text-right">Badge</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filteredData.map((entry, index) => (
              <tr key={index} className="group hover:bg-slate-800/20 transition-colors">
                <td className="px-6 py-4">
                  <span className={`text-sm font-mono font-bold ${index < 3 ? 'text-pink-500' : 'text-slate-600'}`}>
                    #{index + 1}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Link href={`/profile/${entry.id}`} className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 overflow-hidden hover:ring-2 hover:ring-pink-500 transition-all">
                      {entry.avatar ? <img src={entry.avatar} className="w-full h-full object-cover" /> : entry.username[0]}
                    </Link>
                    <div>
                        <Link href={`/profile/${entry.id}`} className="text-white font-medium block hover:text-pink-400 transition-colors uppercase tracking-tight">{entry.username}</Link>
                        <span className="text-[10px] text-slate-500 uppercase font-bold">{entry.role}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Clock className="w-4 h-4 text-pink-400" />
                    <span className="font-bold">{entry.total_minutes}</span>
                    <span className="text-xs text-slate-500">min</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Terminal className="w-4 h-4 text-teal-400" />
                    <span className="font-bold">{entry.tools_used}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-400 font-medium">{entry.sessions_count}</td>
                <td className="px-6 py-4 text-right">
                  {entry.total_minutes > 1000 ? (
                    <Award className="w-5 h-5 text-purple-400 inline" />
                  ) : entry.total_minutes > 500 ? (
                    <Zap className="w-5 h-5 text-blue-400 inline" />
                  ) : (
                    <Rocket className="w-5 h-5 text-slate-600 inline" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredData.length === 0 && (
          <div className="py-20 text-center text-slate-500 italic">Personne n'est encore dans le classement...</div>
        )}
      </div>
    </div>
  );
}
