"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Token d'activation manquant.");
      return;
    }

    const verifyEmail = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const res = await fetch(`${API_URL}/api/auth/verify-email?token=${token}`);
        const data = await res.json();

        if (res.ok) {
          setStatus("success");
          setMessage(data.message || "Votre compte a été activé !");
        } else {
          setStatus("error");
          setMessage(data.detail || "Le lien d'activation est invalide ou a expiré.");
        }
      } catch (err) {
        setStatus("error");
        setMessage("Erreur de connexion au serveur.");
      }
    };

    verifyEmail();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080810] p-4">
      <div className="max-w-md w-full glass-panel p-8 rounded-[2.5rem] border border-white/5 text-center space-y-6 shadow-2xl">
        {status === "loading" && (
          <div className="space-y-4">
            <div className="flex justify-center">
              <Loader2 className="w-16 h-16 text-pink-500 animate-spin" />
            </div>
            <h1 className="text-2xl font-bold text-white">Vérification en cours...</h1>
            <p className="text-slate-400">Nous activons votre accès au laboratoire.</p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-6 animate-in zoom-in duration-500">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                <CheckCircle2 className="w-10 h-10 text-green-400" />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-white">Compte Activé !</h1>
              <p className="text-slate-400">{message}</p>
            </div>
            <Link 
              href="/login" 
              className="flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-pink-600 to-fuchsia-600 text-white font-bold rounded-2xl shadow-lg shadow-pink-500/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              Se connecter <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-6 animate-in shake duration-500">
            <div className="flex justify-center">
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20">
                <XCircle className="w-10 h-10 text-red-400" />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-white">Oops...</h1>
              <p className="text-red-400 font-medium">{message}</p>
            </div>
            <div className="space-y-3">
              <Link 
                href="/register" 
                className="block w-full py-3 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all"
              >
                Réessayer l'inscription
              </Link>
              <Link 
                href="/support" 
                className="block text-sm text-slate-500 hover:text-white transition-colors"
              >
                Contacter le support
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
      </div>
    }>
      <VerifyContent />
    </Suspense>
  );
}
