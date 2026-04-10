"use client";

import { useState, useEffect } from "react";
import { 
  Users, Server, Shield, Activity, 
  Trash2, StopCircle, RefreshCw, 
  Search, ShieldAlert, CheckCircle2,
  Lock, Mail, User, Clock, Terminal, Gem, Rocket
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

interface UserData {
  id: number;
  email: string;
  username: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

interface ContainerData {
  id: string;
  name: string;
  status: string;
  image: string;
  created: string;
}

export default function AdminPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  
  const [users, setUsers] = useState<UserData[]>([]);
  const [containers, setContainers] = useState<ContainerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"users" | "containers">("users");
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);

  useEffect(() => {
    if (user && user.role?.toLowerCase() !== "admin") {
      router.push("/");
    } else if (token) {
      fetchData();
    }
  }, [user, token, router]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, containersRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/admin/users`, {
          headers: { "Authorization": `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/admin/containers`, {
          headers: { "Authorization": `Bearer ${token}` }
        })
      ]);
      
      if (usersRes.ok) setUsers(await usersRes.json());
      if (containersRes.ok) setContainers(await containersRes.json());
    } catch (err) {
      console.error("Failed to fetch admin data", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/admin/users/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id));
        setMessage({ type: "success", text: "Utilisateur supprimé" });
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.detail || "Erreur" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Erreur réseau" });
    }
  };

  const changeRole = async (id: number, newRole: string) => {
    const confirmMsg = `Changer le rôle de l'utilisateur vers ${newRole} ?`;
    if (!confirm(confirmMsg)) return;
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/admin/users/${id}/role`, {
        method: "PATCH",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === id ? { ...u, role: newRole } : u));
        setMessage({ type: "success", text: `Rôle mis à jour vers ${newRole}` });
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.detail || "Erreur" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Erreur réseau" });
    }
  };

  const stopAll = async () => {
    if (!confirm("Arrêter TOUS les conteneurs Kali en cours ?")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/admin/containers/stop-all`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
        setMessage({ type: "success", text: "Tous les conteneurs ont été arrêtés" });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Erreur réseau" });
    }
  };

  if (!user || user.role?.toLowerCase() !== "admin") return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2 flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-500" />
            Panel d'Administration
          </h2>
          <p className="text-slate-400">Gestion des utilisateurs, des instances et surveillance du système.</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={fetchData}
            className="p-2 bg-slate-900/50 hover:bg-slate-800 border border-slate-700 rounded-xl text-slate-300 transition-all"
            title="Actualiser"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={stopAll}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-xl font-bold transition-all"
          >
            <StopCircle className="w-5 h-5" />
            Kill All
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="glass-panel p-6 rounded-3xl border border-pink-500/10 bg-pink-500/5">
          <p className="text-sm font-medium text-slate-400 mb-1">Total Utilisateurs</p>
          <div className="flex items-center gap-3">
            <User className="w-8 h-8 text-pink-400" />
            <p className="text-3xl font-black text-white">{users.length}</p>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl border-fuchsia-500/10 bg-fuchsia-500/5">
          <p className="text-sm font-medium text-slate-400 mb-1">Instances Actives</p>
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-fuchsia-400" />
            <p className="text-3xl font-black text-white">
              {containers.length}
            </p>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 flex items-center gap-5">
          <div className="p-4 bg-purple-500/10 rounded-2xl text-purple-400">
            <Server className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Conteneurs Totaux</p>
            <h3 className="text-3xl font-bold text-white">{containers.length}</h3>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800">
        <div className="flex border-b border-slate-800 bg-slate-900/40">
          <button 
            onClick={() => setActiveTab("users")}
            className={`px-8 py-4 font-bold text-sm transition-all flex items-center gap-2 ${activeTab === "users" ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-400/5' : 'text-slate-400 hover:text-slate-300'}`}
          >
            <User className="w-4 h-4" />
            UTILISATEURS
          </button>
          <button 
            onClick={() => setActiveTab("containers")}
            className={`px-8 py-4 font-bold text-sm transition-all flex items-center gap-2 ${activeTab === "containers" ? 'text-teal-400 border-b-2 border-teal-400 bg-teal-400/5' : 'text-slate-400 hover:text-slate-300'}`}
          >
            <Terminal className="w-4 h-4" />
            CONTENEURS
          </button>
        </div>

        <div className="p-6">
          {message && (
            <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${message.type === 'success' ? 'bg-teal-500/10 border-teal-500/20 text-teal-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
              <p className="font-medium text-sm">{message.text}</p>
              <button onClick={() => setMessage(null)} className="ml-auto text-xs font-bold uppercase tracking-widest opacity-50 hover:opacity-100">Fermer</button>
            </div>
          )}

          {activeTab === "users" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-800">
                    <th className="px-4 py-4">Utilisateur</th>
                    <th className="px-4 py-4">Email</th>
                    <th className="px-4 py-4">Rôle</th>
                    <th className="px-4 py-4">Créé le</th>
                    <th className="px-4 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {users.map((u) => (
                    <tr key={u.id} className="group hover:bg-slate-800/20 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-blue-400 border border-slate-700">
                            {u.username?.[0] || 'U'}
                          </div>
                          <span className="text-white font-medium">{u.username || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-400 text-sm font-mono">{u.email}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${
                          u.role === 'Admin' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-500 text-xs">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="flex gap-1 bg-slate-900/50 p-1 rounded-lg border border-slate-800">
                            {[
                              { label: "FREE", icon: Rocket, color: "text-slate-500", hover: "hover:text-white" },
                              { label: "PRO", icon: Activity, color: "text-blue-500", hover: "hover:text-blue-400" },
                              { label: "VIP", icon: Gem, color: "text-fuchsia-500", hover: "hover:text-fuchsia-400" },
                              { label: "ADMIN", icon: Shield, color: "text-purple-500", hover: "hover:text-purple-400" }
                            ].map((r) => (
                              <button
                                key={r.label}
                                onClick={() => changeRole(u.id, r.label)}
                                className={`p-1.5 rounded-md transition-all ${u.role === r.label ? 'bg-slate-700 ' + r.color : 'text-slate-600 hover:bg-slate-800 ' + r.hover}`}
                                title={`Définir comme ${r.label}`}
                              >
                                <r.icon className="w-4 h-4" />
                              </button>
                            ))}
                          </div>
                          <button 
                            onClick={() => deleteUser(u.id)}
                            disabled={u.role.toLowerCase() === 'admin'}
                            className="p-2 text-slate-500 hover:text-red-400 disabled:opacity-20 transition-colors bg-slate-800 rounded-lg"
                            title="Supprimer l'utilisateur"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-slate-500 text-xs font-bold uppercase tracking-wider border-b border-slate-800">
                    <th className="px-4 py-4">Instance</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Image</th>
                    <th className="px-4 py-4">ID</th>
                    <th className="px-4 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {containers.map((c) => (
                    <tr key={c.id} className="group hover:bg-slate-800/20 transition-colors">
                      <td className="px-4 py-4 font-mono text-sm text-white">{c.name}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${c.status === 'running' ? 'bg-teal-500 shadow-lg shadow-teal-500/50' : 'bg-slate-600'}`} />
                          <span className={`text-xs font-bold uppercase tracking-widest ${c.status === 'running' ? 'text-teal-400' : 'text-slate-500'}`}>
                            {c.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-500 text-xs truncate max-w-[150px]">{c.image}</td>
                      <td className="px-4 py-4 text-slate-600 font-mono text-xs">{c.id}</td>
                      <td className="px-4 py-4 text-right">
                        <button className="p-2 text-slate-500 hover:text-blue-400 transition-colors">
                          <Activity className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {containers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-20 text-center text-slate-500 italic">Aucun conteneur actif détecté.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
