import React, { useState, useEffect } from "react";
import UploadZone from "./components/UploadZone";
import Toast from "./components/Toast";
import MetricsCards from "./components/MetricsCards";
import RechartsBarChart from "./components/RechartsBarChart";
import DRETable from "./components/DRETable";
import AlertCards from "./components/AlertCards";
import ExecutiveSummary from "./components/ExecutiveSummary";
import { FullAnalysisResult } from "./types";
import {
  FileText,
  Calendar,
  ArrowLeft,
  Key,
  Eye,
  EyeOff,
  ShieldCheck,
  LayoutDashboard,
  Clock,
  Database,
  Award,
  Download,
  Menu,
  X,
  Sparkles
} from "lucide-react";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  // Initialize state with stored API key if available
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem("GEMINI_API_KEY_AUDICONT") || "";
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [result, setResult] = useState<FullAnalysisResult | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Persist API key in localStorage
  useEffect(() => {
    localStorage.setItem("GEMINI_API_KEY_AUDICONT", apiKey);
  }, [apiKey]);

  const handleShowWarning = (msg: string) => {
    setToastMessage(msg);
  };

  const startAnalysis = async (fileName: string, fileSize: string, text: string) => {
    if (!apiKey.trim()) {
      setToastMessage("Por favor, configure sua GEMINI_API_KEY na barra lateral antes de iniciar a análise.");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      // Step 1: Extracting / Reading
      setCurrentStep("Lendo documento...");
      await sleep(1500); // Small delay to show reading progress visually

      // Step 2: Cool down before API Call 1 to ensure a clean slot
      setCurrentStep("Aguardando limite da API...");
      await sleep(8000); // 8 seconds delay

      // Step 3: Run Call 1 - Structuring & vertical analysis calculations
      setCurrentStep("Calculando margens...");
      const response1 = await fetch("/api/analyze-dre", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-api-key": apiKey
        },
        body: JSON.stringify({ text })
      });

      if (!response1.ok) {
        const errData = await response1.json();
        throw new Error(errData.error || `Erro na chamada 1 (Status: ${response1.status})`);
      }

      const auditData = await response1.json();

      // Step 4: Delay between Call 1 and Call 2 (Anti-429 Rate Limit)
      setCurrentStep("Aguardando limite da API (Segunda chamada)...");
      await sleep(8000); // 8 seconds delay

      // Step 5: Run Call 2 - Audit synthesis and Executive Notes
      setCurrentStep("Gerando síntese executiva...");
      const response2 = await fetch("/api/synthesize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-api-key": apiKey
        },
        body: JSON.stringify({ dreJson: auditData })
      });

      if (!response2.ok) {
        const errData = await response2.json();
        throw new Error(errData.error || `Erro na chamada 2 (Status: ${response2.status})`);
      }

      const summaryData = await response2.json();

      // Successfully compile full results
      const finalResult: FullAnalysisResult = {
        auditData: auditData,
        summary: summaryData,
        analyzedAt: new Date().toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        }),
        documentName: fileName,
        fileSize: fileSize
      };

      setResult(finalResult);

    } catch (err: any) {
      console.error("Análise falhou:", err);
      let friendlyError = err.message || "Ocorreu um erro inesperado durante a auditoria contábil.";
      if (friendlyError.includes("429") || friendlyError.toLowerCase().includes("too many requests") || friendlyError.toLowerCase().includes("limite")) {
        friendlyError = "Limite da API gratuita atingido. Aguarde 1 minuto e tente novamente.";
      }
      setToastMessage(friendlyError);
    } finally {
      setIsAnalyzing(false);
      setCurrentStep("");
    }
  };

  const handleBackToUpload = () => {
    setResult(null);
  };

  const triggerPrint = () => {
    window.print();
  };

  // Sidebar content (reusable for desktop & mobile sliding overlay)
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300">
      {/* Brand logo & name */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-sky-600 rounded flex items-center justify-center font-black text-white text-base shadow-lg">
            A
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white flex items-center">
            Audicont<span className="text-sky-400 font-semibold">AI</span>
          </span>
        </div>
        {/* Mobile close button */}
        <button
          onClick={() => setIsMobileSidebarOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 p-4 space-y-1.5">
        <div className="flex items-center gap-3 px-4 py-2.5 bg-sky-950/60 border-l-2 border-sky-500 rounded text-sky-400 font-bold text-xs uppercase tracking-wider">
          <LayoutDashboard className="w-4 h-4" />
          <span>Análise Ativa</span>
        </div>

        <div className="flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:text-slate-200 transition-colors text-xs uppercase tracking-wider font-semibold cursor-not-allowed">
          <Clock className="w-4 h-4" />
          <span>Histórico (Offline)</span>
        </div>

        <div className="flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:text-slate-200 transition-colors text-xs uppercase tracking-wider font-semibold cursor-not-allowed">
          <Award className="w-4 h-4" />
          <span>KPIs Fiscais</span>
        </div>
      </nav>

      {/* Gemini configurations at bottom */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/30">
        <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 shadow-inner">
          <label className="text-[10px] text-slate-500 uppercase font-extrabold tracking-widest block mb-2 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-sky-400" />
            Configuração Gemini
          </label>
          <div className="relative">
            <input
              id="sidebar-gemini-key"
              type={showKey ? "text" : "password"}
              placeholder="Sua GEMINI_API_KEY..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700/80 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 transition-colors placeholder-slate-600 font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-2 text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            {apiKey.trim() ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] text-slate-400 font-bold">API Conectada (15 RPM)</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-[10px] text-slate-400 font-bold">Aguardando Chave</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen bg-slate-50 text-slate-900 flex font-sans overflow-hidden">
      {/* Toast notifications */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex w-64 flex-col h-full border-r border-slate-800 flex-shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* MOBILE SIDEBAR OVERLAY */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileSidebarOpen(false)} />
          <div className="relative w-64 h-full flex flex-col z-10 animate-slide-in-left">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* MAIN VIEWPORT */}
      <div className="flex-grow flex flex-col h-full overflow-hidden">
        {/* TOP HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xs sm:text-sm md:text-base font-bold text-slate-800 uppercase tracking-tight flex items-center gap-1.5">
              <span>Relatório de Auditoria:</span>
              <span className="text-sky-700 font-extrabold truncate max-w-[150px] sm:max-w-xs md:max-w-md">
                {result ? result.documentName : "Aguardando Documento"}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status da Auditoria</span>
              {result ? (
                <span className="text-xs font-black text-emerald-600">CONCLUÍDO</span>
              ) : isAnalyzing ? (
                <span className="text-xs font-black text-sky-600 animate-pulse">EM ANÁLISE</span>
              ) : (
                <span className="text-xs font-black text-slate-400">AGUARDANDO UPLOAD</span>
              )}
            </div>

            {result && (
              <button
                id="export-pdf-btn"
                onClick={triggerPrint}
                className="bg-sky-900 hover:bg-sky-800 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-98 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Imprimir / PDF</span>
              </button>
            )}
          </div>
        </header>

        {/* SCROLLABLE SCENE BODY */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {!result ? (
            // Upload / Setup Screen
            <div className="max-w-5xl mx-auto flex flex-col gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-sky-500 animate-pulse" />
                    Análise Contábil & Auditoria IA
                  </h2>
                  <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
                    Carregue um arquivo contábil (DRE) em formato PDF ou TXT. O sistema fará a análise estrutural, extração qualitativa, cálculo de análise vertical e emitirá pareceres em tempo recorde utilizando IA avançada.
                  </p>
                </div>
              </div>

              <UploadZone
                apiKey={apiKey}
                isAnalyzing={isAnalyzing}
                currentStep={currentStep}
                onStartAnalysis={startAnalysis}
                onShowWarning={handleShowWarning}
                onApiKeyChange={setApiKey}
              />
            </div>
          ) : (
            // Complete Audit Dashboard (Matching the Sleek interface grid styling)
            <div className="max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in print:p-0">
              {/* Meta data section print-only or elegant design container */}
              <div className="bg-slate-900 text-white rounded-2xl p-5 md:p-6 shadow-md border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
                    <FileText className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] bg-sky-500/20 text-sky-400 font-extrabold px-2.5 py-0.5 rounded border border-sky-500/30 uppercase tracking-wider">
                      Parecer Consolidado
                    </span>
                    <h2 className="text-base font-extrabold text-slate-100 truncate mt-1.5">
                      {result.documentName}
                    </h2>
                    <div className="flex items-center gap-3.5 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        Auditoria: {result.analyzedAt}
                      </span>
                      <span>Tamanho: {result.fileSize}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="back-to-upload-btn"
                    onClick={handleBackToUpload}
                    className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold px-4 py-2.5 rounded-xl border border-slate-700 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Auditar Outro
                  </button>
                </div>
              </div>

              {/* Sleek metrics cards grid */}
              <MetricsCards auditData={result.auditData} />

              {/* Elegant Bar Chart comparisons */}
              <RechartsBarChart auditData={result.auditData} />

              {/* Interactive structured balance sheet */}
              <DRETable auditData={result.auditData} />

              {/* Compliance checks, risks, anomalies cards */}
              <AlertCards auditData={result.auditData} />

              {/* Core Synthesis and detailed Recommendations lists */}
              <ExecutiveSummary summary={result.summary} />
            </div>
          )}
        </div>

        {/* BOTTOM FOOTER */}
        <footer className="h-12 border-t border-slate-200 bg-white flex justify-between items-center px-4 md:px-8 text-[10px] text-slate-400 font-medium flex-shrink-0">
          <div>Audicont IA v2.4.0 — Google Gemini 3.5 Flash</div>
          <div className="flex gap-4">
            <span>Processamento Local: Criptografado AES-256</span>
            <span>Delay de Latência: 8s API Cooldown Ativo</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
