"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { Terminal, Lock, Mail, ArrowRight, User } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!show2FA) {
        const formData = new URLSearchParams();
        formData.append("username", email);
        formData.append("password", password);

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          if (data.token_type === "2fa_challenge") {
            setShow2FA(true);
          } else {
            login(data.access_token);
          }
        } else {
          setError("Email ou mot de passe incorrect");
        }
      } else {
        // Step 2: Verification du code A2F
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/auth/login-2fa`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, code: twoFactorCode }),
        });
        if (response.ok) {
          const data = await response.json();
          login(data.access_token);
        } else {
          setError("Code A2F incorrect");
        }
      }
    } catch (err) {
      setError("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center relative">
      <div className="w-full max-w-md p-8 glass-panel rounded-2xl relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-gradient-to-br from-fuchsia-600 to-pink-500 rounded-2xl shadow-lg shadow-pink-500/20 mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-400 to-pink-300">
            Connexion FaveLab
          </h2>
          <p className="text-slate-400 text-sm mt-2 text-center">
            Accédez à vos machines d'entraînement Kali Linux.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!show2FA ? (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Adresse Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all font-mono"
                    placeholder="hacker@FaveLab.eu"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-6 py-4">
              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold text-white uppercase tracking-widest">A2F Requise</h3>
                <p className="text-xs text-slate-500">Entrez le code de votre application</p>
              </div>
              <input
                type="text"
                maxLength={6}
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                autoFocus
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 text-center text-3xl font-black text-pink-500 tracking-[0.5em] focus:border-pink-500 outline-none shadow-inner"
                placeholder="000000"
              />
              <button 
                type="button"
                onClick={() => { setShow2FA(false); setTwoFactorCode(""); }}
                className="w-full text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Retour aux identifiants
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-fuchsia-600 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-pink-500/25 transition-all outline-none"
          >
            {isLoading ? "Traitement..." : show2FA ? "Vérifier le code" : "Se connecter"}
            {!isLoading && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm mt-8">
          Pas encore de compte ?{" "}
          <a href="/register" className="text-pink-400 hover:text-pink-300 font-medium transition-colors">
            Créer un compte
          </a>
        </p>
      </div>
    </div>
  );
}
