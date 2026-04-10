"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";

type Message = {
  role: "user" | "bot";
  text: string;
};

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Bonjour ! Je suis l'assistant technique FaveLab. Que puis-je faire pour vous aujourd'hui ? Par exemple, je peux vous aider à trouver vos fichiers ou ouvrir le terminal." }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Ajouter Message utilisateur
    const newMessages: Message[] = [...messages, { role: "user", text: input }];
    setMessages(newMessages);
    setInput("");

    // Simulate Bot Response (Étape 5 logic)
    setTimeout(() => {
      let response = "Je ne suis pas sûr de comprendre. Pouvez-vous reformuler ?";
      const lowerInput = input.toLowerCase();
      
      if (lowerInput.includes("terminal")) {
        response = "Pour ouvrir le terminal, utilisez simplement le raccourci `Ctrl + Alt + T` sur le bureau KasmVNC, ou cliquez sur l'icône de terminal dans la barre des tâches en haut à gauche.";
      } else if (lowerInput.includes("fichier") || lowerInput.includes("dossier")) {
        response = "Vos fichiers personnels sont persistants dans le dossier `/home/kasm-user/`. Vous pouvez y accéder via l'explorateur de fichiers Thunar disponible sur le bureau.";
      } else if (lowerInput.includes("mot de passe") || lowerInput.includes("sudo")) {
        response = "Sur votre instance FaveLab, votre utilisateur courant dispose des droits `sudo` sans mot de passe pour des raisons pratiques lors de vos exercices de pentest.";
      }

      setMessages(prev => [...prev, { role: "bot", text: response }]);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-[500px] glass-panel rounded-2xl overflow-hidden border border-slate-700/50 shadow-2xl">
      <div className="bg-slate-900/80 p-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
          <Bot className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h3 className="font-bold text-slate-100">KaliBot Assistant</h3>
          <p className="text-xs text-teal-400 flex items-center gap-1"><Sparkles className="w-3 h-3"/> Toujours en ligne</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
              msg.role === "user" 
                ? "bg-blue-600 text-white rounded-br-sm" 
                : "bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-sm"
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-slate-900/50 border-t border-slate-800 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Posez votre question technique..." 
          className="flex-1 bg-slate-950 border border-slate-700/50 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-600"
        />
        <button 
          type="submit"
          className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl aspect-square flex items-center justify-center p-2.5 transition-colors"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
