"use client";

import { useState } from "react";
import { 
  Search, Terminal, Shield, Code, Lock, Server, 
  ChevronRight, ExternalLink, PlayCircle, BookOpen, 
  Command, Cpu, Globe, Key, CheckCircle2, AlertCircle, Loader2
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface ToolDocumentation {
  id: string;
  name: string;
  category: "Scanning" | "Exploitation" | "Web" | "Password" | "Sniffing" | "Système";
  icon: React.ReactNode;
  description: string;
  usage: string;
  examples: { cmd: string; desc: string }[];
  exercise: {
    title: string;
    description: string;
    steps: string[];
  };
}

const TOOLS_DATA: ToolDocumentation[] = [
  {
    id: "linux-cli",
    name: "Bases Linux (CLI)",
    category: "Système",
    icon: <Terminal className="w-6 h-6" />,
    description: "Le shell est le cœur de Kali Linux. Maîtriser les commandes de base est crucial avant d'utiliser des outils complexes. Voici les fondamentaux pour naviguer, manipuler des fichiers et gérer les permissions.",
    usage: "commande [options] [arguments]",
    examples: [
      { cmd: "ls -R /etc", desc: "Lister récursivement le contenu du dossier de configuration." },
      { cmd: "mkdir -p lab/test/vuln", desc: "Créer une arborescence de dossiers complète en une fois." },
      { cmd: "grep -r \"root\" /etc/passwd", desc: "Rechercher une chaîne de caractères dans un fichier sensible." },
      { cmd: "chmod 700 secret.txt", desc: "Rendre un fichier accessible uniquement par son propriétaire." }
    ],
    exercise: {
      title: "Parcours de l'Arborescence",
      description: "Apprenez à manipuler le système de fichiers sans erreur.",
      steps: [
        "Allez dans votre dossier personnel : cd ~",
        "Créez un dossier nommé 'FaveLab' : mkdir FaveLab",
        "Créez un fichier vide à l'intérieur : touch FaveLab/notes.txt",
        "Écrivez 'Hello Hacker' dedans : echo 'Hello Hacker' > FaveLab/notes.txt",
        "Changez les permissions pour que PERSONNE d'autre ne puisse le lire : chmod 600 FaveLab/notes.txt",
        "Vérifiez les permissions avec : ls -l FaveLab/"
      ]
    }
  },
  {
    id: "nmap",
    name: "Nmap",
    category: "Scanning",
    icon: <Globe className="w-6 h-6" />,
    description: "Network Mapper est indispensable pour la reconnaissance. Il permet de découvrir des hôtes, des services ouverts, et même des vulnérabilités via des scripts (NSE).",
    usage: "nmap [Options] [Cible]",
    examples: [
      { cmd: "nmap -Pn -sS -F 10.10.10.1", desc: "Scan rapide 'Stealth TCP' sans ping préalable (plus discret)." },
      { cmd: "nmap --script vuln 10.10.10.1", desc: "Lancer tous les scripts de détection de vulnérabilités connus." },
      { cmd: "nmap -oN scan.txt 10.10.10.1", desc: "Sauvegarder le résultat du scan dans un fichier texte." }
    ],
    exercise: {
      title: "Chasse aux Services Cachés",
      description: "Utilisez Nmap pour trouver un service spécifique sur un réseau simulé.",
      steps: [
        "Scannez votre propre machine : nmap localhost",
        "Essayez de détecter la version du service web VNC : nmap -sV -p 6901 localhost",
        "Utilisez le script NSE de détection HTTP : nmap --script http-title localhost",
        "Sauvegardez le résultat de l'analyse (script http-title) dans un fichier : nmap --script http-title localhost > scan_report.txt"
      ]
    }
  },
  {
    id: "msfconsole",
    name: "Metasploit",
    category: "Exploitation",
    icon: <Cpu className="w-6 h-6" />,
    description: "La plateforme d'exploitation industrielle. Elle permet d'automatiser le cycle d'exploitation, de la vulnérabilité au contrôle total (session Meterpreter).",
    usage: "msfconsole",
    examples: [
      { cmd: "show payloads", desc: "Lister les charges utiles disponibles pour votre exploit actuel." },
      { cmd: "set RHOSTS 10.10.10.5", desc: "Définir l'adresse IP de la cible dans un module." },
      { cmd: "exploit -j", desc: "Lancer l'exploitation en tâche de fond (Job)." },
      { cmd: "sessions -i 1", desc: "Interagir avec la session numéro 1 ouverte." }
    ],
    exercise: {
      title: "Votre Premier Payload",
      description: "Générez un payload simple pour comprendre comment MSF gère les connexions inverses.",
      steps: [
        "Lancez msfconsole.",
        "Cherchez un handler (réceptionneur) : use multi/handler",
        "Définissez le payload : set PAYLOAD linux/x64/meterpreter/reverse_tcp",
        "Configurez votre adresse locale (LHOST) et port (LPORT).",
        "Tapez 'generate -f elf -o shell.elf' pour créer le fichier malveillant simulé.",
        "Observez l'output : vous avez créé un exécutable qui attend une connexion !"
      ]
    }
  },
  {
    id: "sqlmap",
    name: "SQLmap",
    category: "Web",
    icon: <Server className="w-6 h-6" />,
    description: "Le détecteur d'injection SQL automatique. Il peut récupérer des bases de données entières, extraire des mots de passe hachés, et même uploader des fichiers sur le serveur.",
    usage: "sqlmap -u \"URL\" [Options]",
    examples: [
      { cmd: "sqlmap -u \"http://site.com/user.php?id=1\" --current-user", desc: "Trouver l'utilisateur actuel de la DB." },
      { cmd: "sqlmap -u \"URL\" --tables -D public", desc: "Lister les tables du schéma 'public'." },
      { cmd: "sqlmap -u \"URL\" --os-shell", desc: "Tenter d'obtenir un shell interactif sur le système distant." }
    ],
    exercise: {
      title: "Extraction de Données",
      description: "Récupérez les noms de colonnes d'une table vulnérable imaginaire.",
      steps: [
        "Saisissez l'URL d'un labo web : sqlmap -u 'http://localhost/view.php?id=1'",
        "Trouvez le nom des colonnes pour la table 'users' : --columns -T users",
        "Extraire les colonnes 'username' et 'password' : --dump -C 'username,password' -T users",
        "Note: Pour la validation, sqlmap doit avoir fini de dumper les données."
      ]
    }
  },
  {
    id: "john",
    name: "John the Ripper",
    category: "Password",
    icon: <Key className="w-6 h-6" />,
    description: "Le casseur de mots de passe polyvalent. Il supporte des centaines de formats et utilise des techniques de cracking intelligentes pour minimiser le temps de calcul.",
    usage: "john [Options] [HashFile]",
    examples: [
      { cmd: "john --format=raw-md5 myhashes.txt", desc: "Forcer le format si John ne le détecte pas automatiquement." },
      { cmd: "john --rules rockyou.txt", desc: "Appliquer des règles de mutation (majuscules, chiffres à la fin, etc.)." },
      { cmd: "john --incremental:Digits hashes.txt", desc: "Tenter uniquement des combinaisons de chiffres." }
    ],
    exercise: {
      title: "Attaque par Règles",
      description: "Utilisez les règles de mutation de John pour casser un mot de passe complexe.",
      steps: [
        "Créez un hash MD5 du mot de passe 'secret' : echo -n 'secret' | md5sum > hash.txt",
        "Créez un dictionnaire simple contenant 'password' et 'secret' : echo -e 'password\nsecret' > wordlist.txt",
        "Lancez John : john --format=raw-md5 --wordlist=wordlist.txt hash.txt",
        "Vérifiez le résultat : john --show hash.txt"
      ]
    }
  }
];

export default function ToolsPage() {
  const { token } = useAuth();
  const [selectedTool, setSelectedTool] = useState<ToolDocumentation | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{success: boolean, message: string} | null>(null);

  const verifyLab = async (exerciseId: string) => {
    if (!token) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/labs/verify/${exerciseId}`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setVerifyResult(data);
    } catch (err) {
      setVerifyResult({ success: false, message: "Erreur de connexion au serveur de validation." });
    } finally {
      setVerifying(false);
    }
  };

  const filteredTools = TOOLS_DATA.filter(tool => 
    tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tool.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Lexique des Outils</h2>
          <p className="text-slate-400">Apprenez à maîtriser l'arsenal de Kali Linux avec ces guides pratiques.</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text"
            placeholder="Rechercher un outil..."
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all shadow-lg"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {selectedTool ? (
        <div className="space-y-6">
          <button 
            onClick={() => setSelectedTool(null)}
            className="flex items-center gap-2 text-pink-400 hover:text-pink-300 transition-colors font-medium"
          >
            ← Retour à la liste
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Tool Header */}
              <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity transform rotate-12">
                  {selectedTool.icon}
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-pink-500/10 text-pink-400 rounded-2xl border border-pink-500/20">
                    {selectedTool.icon}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-pink-400/80">{selectedTool.category}</span>
                    <h3 className="text-4xl font-bold text-white">{selectedTool.name}</h3>
                  </div>
                </div>
                <p className="text-lg text-slate-300 leading-relaxed mb-6">
                  {selectedTool.description}
                </p>
              </div>

              {/* Usage & Examples */}
              <div className="glass-panel p-8 rounded-3xl space-y-6">
                <div className="flex items-center gap-3 text-white mb-2">
                  <Command className="w-5 h-5 text-teal-400" />
                  <h4 className="text-xl font-bold">Utilisation & Syntaxe</h4>
                </div>
                <div className="bg-black/40 p-4 rounded-xl border border-slate-800 font-mono text-pink-400 mb-6">
                  {selectedTool.usage}
                </div>
                
                <h5 className="font-semibold text-white mb-3">Exemples Communs :</h5>
                <div className="space-y-4">
                  {selectedTool.examples.map((example, i) => (
                    <div key={i} className="group p-4 bg-slate-900/30 rounded-xl border border-slate-800 hover:border-slate-700 transition-all">
                      <code className="block text-teal-300 mb-2 font-mono">{example.cmd}</code>
                      <p className="text-sm text-slate-400">{example.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Exercise Card */}
              <div className="glass-panel p-6 rounded-3xl border-l-4 border-l-teal-500 shadow-xl shadow-teal-500/5">
                <div className="flex items-center gap-3 text-teal-400 mb-4">
                  <BookOpen className="w-6 h-6" />
                  <h4 className="text-xl font-bold">Exercice Pratique</h4>
                </div>
                <p className="text-white font-semibold mb-4">{selectedTool.exercise.title}</p>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  {selectedTool.exercise.description}
                </p>
                <div className="space-y-4">
                  {selectedTool.exercise.steps.map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-xs font-bold text-teal-400">
                        {i + 1}
                      </div>
                      <p className="text-sm text-slate-300">{step}</p>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => verifyLab(selectedTool.id)}
                  disabled={verifying}
                  className="w-full mt-8 py-3 bg-teal-500/10 hover:bg-teal-500 text-teal-400 hover:text-white border border-teal-500/20 rounded-xl font-bold transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {verifying ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <PlayCircle className="w-5 h-5" />
                  )}
                  {verifying ? "Vérification..." : "Vérifier ma Solution"}
                  {!verifying && <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                </button>

                {verifyResult && (
                  <div className={`mt-4 p-4 rounded-xl border flex gap-3 animate-in zoom-in-95 duration-300 ${
                    verifyResult.success 
                      ? "bg-teal-500/10 border-teal-500/30 text-teal-300" 
                      : "bg-red-500/10 border-red-500/30 text-red-300"
                  }`}>
                    {verifyResult.success ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                    <p className="text-sm font-medium">{verifyResult.message}</p>
                  </div>
                )}
              </div>

              {/* Tips / Extra */}
              <div className="glass-panel p-6 rounded-3xl border border-pink-500/10 bg-pink-500/5">
                <Shield className="w-6 h-6 text-pink-400 mb-3" />
                <h4 className="text-lg font-bold text-white mb-2">Conseil de Hacker</h4>
                <p className="text-slate-400 text-sm italic">
                  "Toujours vérifier si vous avez l'autorisation légale avant de lancer un scan sur un domaine externe."
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTools.length > 0 ? (
            filteredTools.map((tool) => (
              <div 
                key={tool.id}
                onClick={() => setSelectedTool(tool)}
                className="glass-panel p-6 rounded-3xl hover:-translate-y-2 transition-all cursor-pointer group border border-transparent hover:border-pink-500/30"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-slate-900 rounded-2xl text-pink-400 group-hover:scale-110 transition-transform">
                    {tool.icon}
                  </div>
                  <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-400">
                    {tool.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-pink-400 transition-colors uppercase tracking-tight">
                  {tool.name}
                </h3>
                <p className="text-slate-400 text-sm line-clamp-2 leading-relaxed mb-6">
                  {tool.description}
                </p>
                <div className="flex items-center text-pink-400 text-sm font-bold gap-2">
                  Lire le guide
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-slate-500 text-xl">Aucun outil trouvé pour cette recherche.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
