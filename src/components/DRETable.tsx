import React from "react";
import { AuditData, DREItem } from "../types";

interface DRETableProps {
  auditData: AuditData;
}

export default function DRETable({ auditData }: DRETableProps) {
  const { periodos, dre } = auditData;

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  const formatPercent = (pct: number) => {
    return `${pct.toFixed(1)}%`;
  };

  // Helper to detect if a row is a "total/result" row (for styling)
  const isResultRow = (rubrica: string) => {
    const r = rubrica.toLowerCase();
    return (
      r.includes("lucro bruto") ||
      r.includes("ebitda") ||
      r.includes("lajida") ||
      r.includes("ebit") ||
      r.includes("lajir") ||
      r.includes("lucro líquido") ||
      r.includes("lucro liquido") ||
      r.includes("receita operacional líquida") ||
      r.includes("receita líquida") ||
      r.includes("resultado operacional") ||
      r.includes("resultado líquido")
    );
  };

  return (
    <div id="dre-structure-table" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <div className="p-5 md:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Demonstração do Resultado do Exercício Estruturada</h3>
          <p className="text-xs text-slate-500 mt-0.5">Visão vertical comparativa e proporção de contas em relação à receita líquida</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
              <th className="py-4 px-6 font-semibold">Conta Contábil / Rubrica</th>
              {periodos.map((p) => (
                <React.Fragment key={p}>
                  <th className="py-4 px-4 text-right font-semibold">{p} (R$ mil)</th>
                  <th className="py-4 px-4 text-right font-semibold text-slate-500">% AV</th>
                </React.Fragment>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 text-sm">
            {dre.map((item, index) => {
              const highlight = isResultRow(item.rubrica);
              return (
                <tr
                  key={index}
                  className={`transition-colors hover:bg-slate-50/50 ${
                    highlight ? "bg-slate-50/70 font-bold text-slate-950" : "text-slate-700"
                  }`}
                >
                  <td className="py-3.5 px-6 font-medium">
                    {item.rubrica}
                  </td>
                  {periodos.map((_, pIdx) => {
                    const value = item.valores[pIdx];
                    const av = item.analiseVertical[pIdx];

                    return (
                      <React.Fragment key={pIdx}>
                        {/* Nominal value */}
                        <td className="py-3.5 px-4 text-right font-mono text-xs">
                          {value !== undefined ? (
                            <span className={value < 0 ? "text-rose-600 font-semibold" : ""}>
                              {value < 0 ? `(${formatNumber(Math.abs(value))})` : formatNumber(value)}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal">-</span>
                          )}
                        </td>
                        {/* Vertical Analysis % */}
                        <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-500 font-semibold">
                          {av !== undefined ? formatPercent(av) : <span className="text-slate-300 font-normal">-</span>}
                        </td>
                      </React.Fragment>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-50 border-t border-slate-150 p-4 text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:justify-between font-medium">
        <span>* AV = Análise Vertical (Base 100% calculada automaticamente sobre a Receita Líquida).</span>
        <span>Valores expressos em milhares de Reais (R$).</span>
      </div>
    </div>
  );
}
