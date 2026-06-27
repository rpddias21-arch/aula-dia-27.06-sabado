import React, { useState } from "react";
import { Key, Eye, EyeOff, ShieldCheck, Database } from "lucide-react";

interface HeaderProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export default function Header({ apiKey, onApiKeyChange }: HeaderProps) {
  const [showKey, setShowKey] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(true);

  return (
    <header id="app-header" className="bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Title and Logo */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-600 rounded-lg text-white shadow-inner flex items-center justify-center">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Audicont
              <span className="text-xs bg-sky-500/20 text-sky-400 font-medium px-2 py-0.5 rounded border border-sky-500/30">
                Auditoria IA
              </span>
            </h1>
            <p className="text-sm text-slate-400">
              Análise e auditoria automatizada de demonstrações contábeis (DRE) via Gemini AI
            </p>
          </div>
        </div>

        {/* API Key configuration panel */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 transition-all duration-300 shadow-sm">
            <div className="flex items-center gap-2 text-slate-300 text-xs font-semibold uppercase tracking-wider">
              <Key className="w-4 h-4 text-sky-400" />
              <span>Configuração da API</span>
            </div>

            <div className="relative flex items-center gap-1.5 mt-2 sm:mt-0">
              <input
                id="gemini-api-key-input"
                type={showKey ? "text" : "password"}
                placeholder="Insira sua GEMINI_API_KEY..."
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                className="bg-slate-950 text-slate-200 text-xs rounded-lg pl-3 pr-8 py-1.5 w-full sm:w-60 border border-slate-700 focus:outline-none focus:border-sky-500 transition-colors placeholder-slate-500 font-mono"
              />
              <button
                type="button"
                id="toggle-key-visibility"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 text-slate-400 hover:text-slate-200 transition-colors p-1 rounded focus:outline-none"
                title={showKey ? "Ocultar Chave" : "Mostrar Chave"}
              >
                {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              {apiKey.trim() ? (
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  Pronta
                </span>
              ) : (
                <span className="text-amber-400 font-medium flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  Requer Chave
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
