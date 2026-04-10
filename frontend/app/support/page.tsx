import Chatbot from "../../components/Chatbot";
import { BookOpen, AlertTriangle, TerminalSquare } from "lucide-react";

export default function SupportPage() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Support & Base de Connaissances</h2>
        <p className="text-slate-400">Trouvez des réponses rapides à vos questions ou utilisez notre assistant.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Colonne Documentation */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border-t-2 border-t-fuchsia-500">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-fuchsia-400"/> Démarrage Rapide
            </h3>
            <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
              <p>
                <strong>Bienvenue sur FaveLab !</strong> Lorsque vous lancez une instance depuis le Dashboard, un conteneur sécurisé `kasmweb/kali-linux-full` est déployé exclusivement pour vous.
              </p>
              <ul className="list-disc leading-loose list-inside ml-2">
                <li>Le port est automatiquement redirigé via HTTPS.</li>
                <li>Votre mot de passe est injecté uniquement le temps de votre session.</li>
                <li>Si vous quittez la fenêtre, votre machine continue de tourner en arrière-plan jusqu'à expiration du timer (30 min en Gratuit).</li>
              </ul>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <TerminalSquare className="w-5 h-5 text-pink-400"/> Outils Pré-installés
            </h3>
            <p className="text-slate-300 text-sm mb-3">L'image complète de Kali Linux inclut l'arsenal classique :</p>
            <div className="flex flex-wrap gap-2">
              {['Nmap', 'Metasploit', 'SQLmap', 'John the Ripper', 'Hydra', 'Wireshark'].map(tool => (
                <span key={tool} className="px-3 py-1 rounded bg-slate-800 text-xs font-mono text-pink-300 border border-slate-700">{tool}</span>
              ))}
            </div>
          </div>
          
          <div className="glass-panel p-6 rounded-2xl border border-red-500/20 bg-red-500/5">
            <h3 className="text-lg font-bold text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5"/> Règle de Sécurité Strictes
            </h3>
            <p className="text-slate-400 text-sm mt-2">
              Toutes vos requêtes réseau sont surveillées. Toute tentative de scan ou d'attaque vers des adresses IP n'appartenant pas aux laboratoires autorisés entraînera une suppression immédiate et définitive du compte.
            </p>
          </div>
        </div>

        {/* Colonne Chatbot */}
        <div>
          <div className="sticky top-8">
            <Chatbot />
          </div>
        </div>

      </div>
    </div>
  );
}
