export interface DREItem {
  rubrica: string;
  valores: number[];
  analiseVertical: number[];
}

export interface AuditData {
  periodos: string[];
  dre: DREItem[];
  divergenciasEncontradas: string[];
  dadosFaltantes: string[];
}

export interface ExecutiveSummary {
  margensEComposicao: string[];
  riscosEAlertas: string[];
  recomendacoes: string[];
}

export interface FullAnalysisResult {
  auditData: AuditData;
  summary: ExecutiveSummary;
  analyzedAt: string;
  documentName: string;
  fileSize: string;
}

export interface AppState {
  apiKey: string;
  isAnalyzing: boolean;
  currentStep: string;
  error: string | null;
  result: FullAnalysisResult | null;
}
