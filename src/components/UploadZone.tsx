import React, { useState, useRef } from "react";
import { Upload, FileText, CheckCircle, Loader2, Play, Info, AlertCircle, Clipboard } from "lucide-react";
import { extractTextFromFile } from "../utils/pdfExtractor";

interface UploadZoneProps {
  apiKey: string;
  isAnalyzing: boolean;
  currentStep: string;
  onStartAnalysis: (fileName: string, fileSize: string, text: string) => void;
  onShowWarning: (msg: string) => void;
  onApiKeyChange?: (key: string) => void;
}

// Sample files content to allow instant user testing
const SAMPLES = [
  {
    id: "sample-alfa",
    title: "Amostra Alfa S.A. (Completa)",
    description: "DRE padrão de dois anos com crescimento saudável, sem inconformidades estruturais.",
    fileName: "dre_alfa_sa_2023_2024.txt",
    fileSize: "1.2 KB",
    content: `Demonstração do Resultado do Exercício - Alfa S.A.
Período: Anos de 2023 e 2024 (valores em R$ milhares)

Receita Operacional Líquida:
2023: R$ 500.000
2024: R$ 580.000

Custo das Mercadorias Vendidas (CMV):
2023: R$ -250.000
2024: R$ -280.000

Lucro Bruto:
2023: R$ 250.000
2024: R$ 300.000

Despesas Operacionais:
Despesas com Vendas:
2023: R$ -80.000
2024: R$ -90.000
Despesas Administrativas:
2023: R$ -50.000
2024: R$ -55.000

EBITDA (Lucro Antes de Juros, Impostos, Depreciação e Amortização):
2023: R$ 120.000
2024: R$ 155.000

Depreciação e Amortização:
2023: R$ -20.000
2024: R$ -22.000

EBIT (Resultado Operacional antes do Financeiro):
2023: R$ 100.000
2024: R$ 133.000

Resultado Financeiro Líquido:
2023: R$ -15.000
2024: R$ -12.000

Resultado Antes dos Impostos (LAIR):
2023: R$ 85.000
2024: R$ 121.000

Imposto de Renda e CSLL:
2023: R$ -28.900
2024: R$ -41.140

Lucro Líquido do Exercício:
2023: R$ 56.100
2024: R$ 79.860`
  },
  {
    id: "sample-beta",
    title: "Amostra Beta Ltda (Divergências)",
    description: "DRE com dados faltantes (impostos) e erro aritmético crítico no somatório de custos.",
    fileName: "dre_beta_ltda_inconsistente.txt",
    fileSize: "0.9 KB",
    content: `Demonstração do Resultado - Beta Ltda.
Períodos: 2022, 2023 e 2024 (valores expressos em R$)

Receita Líquida:
2022: R$ 100.000
2023: R$ 120.000
2024: R$ 150.000

Custos Operacionais:
2022: R$ -60.000
2023: R$ -70.000
2024: R$ -95.000

Lucro Bruto Declarado:
2022: R$ 40.000
2023: R$ 48.000
2024: R$ 65.000  (Nota de auditoria interna: O Lucro Bruto real deveria ser R$ 55.000 tendo em vista os custos operacionais de 95.000!)

Despesas Gerais e Administrativas:
2022: R$ -20.000
2023: R$ -25.000
2024: R$ -28.000

Lucro Líquido do Exercício:
2022: R$ 20.000
2023: R$ 23.000
2024: R$ 37.000

Nota: Não há registro de provisões fiscais (IRPJ/CSLL), nem despesas financeiras especificadas no balanço.`
  }
];

export default function UploadZone({
  apiKey,
  isAnalyzing,
  currentStep,
  onStartAnalysis,
  onShowWarning,
  onApiKeyChange
}: UploadZoneProps) {
  const [activeTab, setActiveTab] = useState<"file" | "paste">("file");
  const [manualText, setManualText] = useState("");
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; text: string } | null>(null);
  const [isReading, setIsReading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File loading helper
  const handleFile = async (file: File) => {
    setIsReading(true);
    try {
      const text = await extractTextFromFile(file);
      const sizeStr = (file.size / 1024).toFixed(1) + " KB";
      setSelectedFile({
        name: file.name,
        size: sizeStr,
        text: text
      });
    } catch (err: any) {
      onShowWarning(err.message || "Erro ao ler o arquivo selecionado.");
    } finally {
      setIsReading(false);
    }
  };

  // Drag-and-drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await handleFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Load samples directly
  const loadSample = (sampleId: string) => {
    const sample = SAMPLES.find((s) => s.id === sampleId);
    if (sample) {
      setSelectedFile({
        name: sample.fileName,
        size: sample.fileSize,
        text: sample.content
      });
    }
  };

  // Start analysis trigger
  const handleStart = () => {
    if (!apiKey.trim()) {
      onShowWarning("Por favor, configure sua GEMINI_API_KEY na barra lateral esquerda antes de iniciar a análise.");
      return;
    }
    if (activeTab === "file") {
      if (!selectedFile) {
        onShowWarning("Por favor, faça o upload de um arquivo ou selecione uma amostra antes de prosseguir.");
        return;
      }
      onStartAnalysis(selectedFile.name, selectedFile.size, selectedFile.text);
    } else {
      if (!manualText.trim()) {
        onShowWarning("Por favor, digite ou cole as contas e valores do seu balanço antes de prosseguir.");
        return;
      }
      const sizeStr = (manualText.length / 1024).toFixed(1) + " KB";
      onStartAnalysis("Texto Colado Manualmente", sizeStr, manualText);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Sleek inline warning & configuration box if API key is missing */}
      {!apiKey.trim() && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-100 text-amber-800 rounded-xl flex-shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Chave de API do Gemini Não Configurada</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-xl">
                Esta aplicação utiliza a API do Gemini para realizar os pareceres de auditoria. Insira sua chave de API abaixo para começar a usar. Suas chaves ficam seguras apenas no seu navegador.
              </p>
            </div>
          </div>
          <div className="w-full md:w-auto flex-shrink-0">
            <input
              type="password"
              placeholder="Cole sua GEMINI_API_KEY aqui..."
              onChange={(e) => onApiKeyChange?.(e.target.value)}
              className="w-full md:w-72 bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-sky-500 font-mono shadow-sm"
            />
          </div>
        </div>
      )}

      <div id="upload-module" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Upload zone and trigger (2/3 width on large screens) */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-2 gap-1 bg-white p-1 rounded-xl border border-slate-200/60 shadow-sm">
          <button
            type="button"
            onClick={() => {
              setActiveTab("file");
              setManualText("");
            }}
            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${
              activeTab === "file"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Upload className="w-4 h-4" />
            Carregar Arquivo (.txt, .pdf)
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("paste");
              setSelectedFile(null);
            }}
            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${
              activeTab === "paste"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Clipboard className="w-4 h-4" />
            Digitar / Colar Texto
          </button>
        </div>

        {activeTab === "file" ? (
          <>
            <div
              id="drag-drop-container"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={!isAnalyzing && !isReading ? triggerFileInput : undefined}
              className={`relative border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[300px] cursor-pointer
                ${isDragActive ? "border-sky-500 bg-sky-50/50" : "border-slate-300 bg-white hover:border-sky-400 hover:shadow-md"}
                ${isAnalyzing || isReading ? "opacity-60 cursor-not-allowed pointer-events-none" : ""}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.pdf"
                onChange={handleInputChange}
                className="hidden"
                disabled={isAnalyzing || isReading}
              />

              {isReading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-12 h-12 text-sky-600 animate-spin" />
                  <p className="text-slate-700 font-medium">Extraindo texto do documento...</p>
                  <p className="text-xs text-slate-400">Processando e interpretando caracteres</p>
                </div>
              ) : selectedFile ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-sky-50 rounded-full text-sky-600">
                    <FileText className="w-12 h-12" />
                  </div>
                  <div>
                    <p className="text-slate-950 font-bold text-lg max-w-md truncate" title={selectedFile.name}>
                      {selectedFile.name}
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">Tamanho: {selectedFile.size}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 text-xs font-semibold">
                    <CheckCircle className="w-4 h-4" />
                    Documento carregado com sucesso
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <div className="p-5 bg-slate-50 rounded-full text-slate-400 border border-slate-100 shadow-inner">
                    <Upload className="w-10 h-10 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-slate-950 font-bold text-lg">Arraste e solte seu arquivo aqui</p>
                    <p className="text-sm text-slate-500 mt-1">Ou clique para navegar e selecionar de sua máquina</p>
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 mt-2">
                    <Info className="w-3.5 h-3.5 text-sky-500" />
                    Formatos suportados: Arquivo de Texto (.txt) ou PDF (.pdf)
                  </div>
                </div>
              )}
            </div>

            {/* Scanned PDF warning help alert */}
            <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
              <Info className="w-4.5 h-4.5 text-sky-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 block mb-0.5">Seu PDF é uma foto ou imagem escaneada?</span>
                Balanços escaneados ou fotografados sem camada de texto digital não podem ser extraídos localmente pelo navegador. Para resolver isso, alterne para a aba <strong className="text-slate-900">"Digitar / Colar Texto"</strong> acima e cole o texto ou valores, ou utilize um PDF digital de origem (exportado do ERP/Excel).
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col gap-4 animate-fade-in">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">Digitar ou Colar Contas do Balanço / DRE</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cole livremente o conteúdo da sua DRE, incluindo contas e valores correspondentes. O Gemini analisará a estrutura do texto, organizará os períodos e realizará os cálculos matemáticos.
              </p>
            </div>
            <textarea
              rows={12}
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              disabled={isAnalyzing}
              placeholder={`Cole suas informações neste formato ou similar:

Demonstração do Resultado - Exemplo Ltda.
Receita Líquida:
2023: R$ 4.820.000
2024: R$ 5.410.000

Custo das Mercadorias:
2023: R$ -2.410.000
2024: R$ -2.600.000

Lucro Bruto: ...`}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 text-xs font-mono text-slate-800 focus:outline-none focus:border-sky-500 transition-colors placeholder-slate-400 focus:bg-white resize-y"
            />
          </div>
        )}

        {/* Action Button */}
        {((activeTab === "file" && selectedFile) || (activeTab === "paste" && manualText.trim())) && !isAnalyzing && (
          <button
            id="start-analysis-btn"
            onClick={handleStart}
            className="w-full bg-sky-900 hover:bg-sky-800 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Iniciar Auditoria & Análise Contábil
          </button>
        )}

        {/* Analysis Loading Screen */}
        {isAnalyzing && (
          <div id="loading-stage-panel" className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl shadow-xl border border-slate-800 animate-pulse">
            <div className="flex items-center gap-4">
              <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
              <div>
                <h3 className="font-bold text-lg">Executando Auditoria Inteligente...</h3>
                <p className="text-xs text-slate-400 mt-0.5">As chamadas são pausadas intencionalmente para respeitar os limites de requisições por minuto (RPM) da API gratuita.</p>
              </div>
            </div>

            {/* Steps Trackers */}
            <div className="mt-6 space-y-3.5 border-t border-slate-800 pt-5">
              {[
                { step: "Lendo documento...", desc: "Extração de texto e estruturação de caracteres", active: currentStep === "Lendo documento..." },
                { step: "Aguardando limite da API...", desc: "Pausa regulamentar de 8 segundos (Anti-429)", active: currentStep === "Aguardando limite da API..." },
                { step: "Calculando margens...", desc: "Chamada 1: Estruturando DRE e Análise Vertical", active: currentStep === "Calculando margens..." },
                { step: "Aguardando limite da API (Segunda chamada)...", desc: "Pausa regulamentar de 8 segundos para síntese", active: currentStep === "Aguardando limite da API (Segunda chamada)..." },
                { step: "Gerando síntese executiva...", desc: "Chamada 2: Detecção de riscos, auditoria e recomendações", active: currentStep === "Gerando síntese executiva..." }
              ].map((item, idx) => {
                const stepIdx = [
                  "Lendo documento...",
                  "Aguardando limite da API...",
                  "Calculando margens...",
                  "Aguardando limite da API (Segunda chamada)...",
                  "Gerando síntese executiva..."
                ].indexOf(currentStep);

                const isCompleted = idx < stepIdx;
                const isActive = item.active;

                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 transition-opacity duration-300 ${
                      isActive ? "opacity-100" : isCompleted ? "opacity-80" : "opacity-40"
                    }`}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {isCompleted ? (
                        <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] text-slate-950 font-bold">
                          ✓
                        </div>
                      ) : isActive ? (
                        <div className="w-4 h-4 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700" />
                      )}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${isActive ? "text-sky-400" : "text-white"}`}>
                        {item.step}
                      </p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Amostras (1/3 width on large screens) */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2 border-b border-slate-200 pb-3">
            <Info className="w-5 h-5 text-sky-600" />
            Não possui um arquivo?
          </h3>
          <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
            Selecione uma de nossas demonstrações financeiras (DRE) prontas para testar o sistema instantaneamente e ver como a inteligência artificial analisa os números!
          </p>

          <div className="mt-4 space-y-3">
            {SAMPLES.map((sample) => (
              <button
                key={sample.id}
                onClick={() => loadSample(sample.id)}
                disabled={isAnalyzing || isReading}
                className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 flex flex-col gap-1 focus:outline-none
                  ${selectedFile?.name === sample.fileName
                    ? "bg-sky-50 border-sky-400 shadow-sm text-sky-950 ring-1 ring-sky-400"
                    : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                  }
                  ${isAnalyzing || isReading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-bold text-slate-900">{sample.title}</span>
                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 font-mono">
                    {sample.fileSize}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                  {sample.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-100 border border-slate-200 p-3 rounded-xl mt-6">
          <p className="text-[11px] text-slate-600 flex items-start gap-1.5 font-medium leading-normal">
            <AlertCircle className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Atenção:</strong> Suas chaves de API nunca são salvas em bancos de dados. Elas permanecem salvas apenas temporariamente na memória do navegador do seu computador.
            </span>
          </p>
        </div>
      </div>
    </div>
    </div>
  );
}
