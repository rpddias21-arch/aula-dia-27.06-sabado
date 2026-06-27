import React from "react";
import { AlertOctagon, CheckCircle2, Search, Info } from "lucide-react";
import { AuditData } from "../types";

interface AlertCardsProps {
  auditData: AuditData;
}

export default function AlertCards({ auditData }: AlertCardsProps) {
  const { divergenciasEncontradas, dadosFaltantes } = auditData;

  const hasDivergencias = divergenciasEncontradas && divergenciasEncontradas.length > 0;
  const hasDadosFaltantes = dadosFaltantes && dadosFaltantes.length > 0;

  return (
    <div id="alerts-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Divergências Encontradas Card */}
      <div className={`rounded-xl border p-5 md:p-6 transition-all shadow-sm ${
        hasDivergencias 
          ? "bg-rose-50/50 border-rose-200 text-rose-900" 
          : "bg-emerald-50/40 border-emerald-200 text-emerald-900"
      }`}>
        <div className="flex items-center gap-3 border-b pb-4 mb-4 border-slate-100">
          <div className={`p-2.5 rounded-lg ${hasDivergencias ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base">Inconsistências & Divergências</h3>
            <p className="text-xs text-slate-500 mt-0.5">Auditoria aritmética e conciliação de saldos</p>
          </div>
        </div>

        {hasDivergencias ? (
          <ul className="space-y-3.5">
            {divergenciasEncontradas.map((div, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-700 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0 mt-1.5" />
                <span className="bg-white/70 border border-slate-100 p-2.5 rounded-lg flex-grow shadow-sm">
                  {div}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2.5" />
            <p className="text-sm font-bold text-slate-900">Nenhuma inconsistência identificada</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
              As conciliações aritméticas e correspondências de saldos operacionais estão consistentes.
            </p>
          </div>
        )}
      </div>

      {/* Dados Faltantes Card */}
      <div className={`rounded-xl border p-5 md:p-6 transition-all shadow-sm ${
        hasDadosFaltantes 
          ? "bg-amber-50/50 border-amber-200 text-amber-900" 
          : "bg-emerald-50/40 border-emerald-200 text-emerald-900"
      }`}>
        <div className="flex items-center gap-3 border-b pb-4 mb-4 border-slate-100">
          <div className={`p-2.5 rounded-lg ${hasDadosFaltantes ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base">Omissões & Dados Ausentes</h3>
            <p className="text-xs text-slate-500 mt-0.5">Mapeamento de obrigatoriedades e rubricas</p>
          </div>
        </div>

        {hasDadosFaltantes ? (
          <ul className="space-y-3.5">
            {dadosFaltantes.map((dado, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-700 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0 mt-1.5" />
                <span className="bg-white/70 border border-slate-100 p-2.5 rounded-lg flex-grow shadow-sm">
                  {dado}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2.5" />
            <p className="text-sm font-bold text-slate-900">Balanço estruturalmente completo</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
              Todas as principais rubricas e períodos obrigatórios foram devidamente identificados e mapeados.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
