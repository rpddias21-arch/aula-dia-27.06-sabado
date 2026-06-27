import React from "react";
import { Award, ShieldAlert, Sparkles, TrendingUp } from "lucide-react";
import { ExecutiveSummary as ExecutiveSummaryType } from "../types";

interface ExecutiveSummaryProps {
  summary: ExecutiveSummaryType;
}

export default function ExecutiveSummary({ summary }: ExecutiveSummaryProps) {
  const { margensEComposicao, riscosEAlertas, recomendacoes } = summary;

  return (
    <div id="executive-summary-section" className="bg-white border border-slate-200 rounded-xl p-5 md:p-8 shadow-sm flex flex-col gap-8">
      {/* Executive Header */}
      <div className="border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2 text-sky-800">
          <Award className="w-6 h-6" />
          <span className="text-xs font-extrabold uppercase tracking-widest bg-sky-50 text-sky-800 px-2.5 py-1 rounded-md border border-sky-100">
            Parecer do Auditor
          </span>
        </div>
        <h3 className="font-extrabold text-slate-900 text-xl mt-3">Resumo Executivo para Gestão</h3>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          Síntese consultiva gerada dinamicamente, combinando análise quantitativa vertical e auditoria de riscos operacionais.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Margens e Composição de Custos */}
        <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-200/60 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <TrendingUp className="w-5 h-5 text-sky-800" />
            <h4 className="font-bold text-slate-900 text-sm">Margens & Composição</h4>
          </div>
          <ul className="space-y-3.5">
            {margensEComposicao && margensEComposicao.length > 0 ? (
              margensEComposicao.map((item, idx) => (
                <li key={idx} className="text-xs text-slate-700 leading-relaxed font-medium flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-600 flex-shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">Análise de margens não fornecida.</p>
            )}
          </ul>
        </div>

        {/* Riscos e Alertas de Balanço */}
        <div className="bg-rose-50/20 rounded-xl p-5 border border-rose-200/50 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-rose-200/60 pb-3">
            <ShieldAlert className="w-5 h-5 text-rose-700" />
            <h4 className="font-bold text-rose-950 text-sm">Riscos & Alertas</h4>
          </div>
          <ul className="space-y-3.5">
            {riscosEAlertas && riscosEAlertas.length > 0 ? (
              riscosEAlertas.map((item, idx) => (
                <li key={idx} className="text-xs text-slate-700 leading-relaxed font-medium flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">Nenhum risco detectado pelo auditor.</p>
            )}
          </ul>
        </div>

        {/* Recomendações Estratégicas */}
        <div className="bg-emerald-50/20 rounded-xl p-5 border border-emerald-200/50 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-emerald-200/60 pb-3">
            <Sparkles className="w-5 h-5 text-emerald-700" />
            <h4 className="font-bold text-emerald-950 text-sm">Recomendações de Otimização</h4>
          </div>
          <ul className="space-y-3.5">
            {recomendacoes && recomendacoes.length > 0 ? (
              recomendacoes.map((item, idx) => (
                <li key={idx} className="text-xs text-slate-700 leading-relaxed font-medium flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0 mt-1.5" />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">Nenhuma recomendação fornecida.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
