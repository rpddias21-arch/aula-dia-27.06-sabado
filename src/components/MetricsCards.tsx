import React from "react";
import { TrendingUp, TrendingDown, DollarSign, PieChart, ShieldAlert, Percent } from "lucide-react";
import { AuditData, DREItem } from "../types";

interface MetricsCardsProps {
  auditData: AuditData;
}

export default function MetricsCards({ auditData }: MetricsCardsProps) {
  const { periodos, dre } = auditData;
  const numPeriodos = periodos.length;
  const latestIdx = numPeriodos - 1;
  const latestPeriodo = periodos[latestIdx];
  const previousPeriodo = numPeriodos > 1 ? periodos[latestIdx - 1] : null;

  // Helper to find specific accounts by keyword matching
  const findAccount = (keywords: string[]): DREItem | undefined => {
    return dre.find((item) => {
      const name = item.rubrica.toLowerCase();
      return keywords.every((kw) => name.includes(kw));
    });
  };

  // Find target accounts
  const receitaLíquida = findAccount(["receita", "líquida"]) || findAccount(["receita", "liquida"]) || findAccount(["receita", "operacional"]) || dre[0];
  const lucroBruto = findAccount(["lucro", "bruto"]) || findAccount(["bruto"]);
  const lucroLíquido = findAccount(["lucro", "líquido"]) || findAccount(["lucro", "liquido"]) || findAccount(["resultado", "líquido"]) || dre[dre.length - 1];

  // Extraction helper
  const getValues = (item?: DREItem) => {
    if (!item) return { latest: 0, previous: 0, changePercent: 0 };
    const latestVal = item.valores[latestIdx] ?? 0;
    const previousVal = numPeriodos > 1 ? (item.valores[latestIdx - 1] ?? 0) : 0;
    
    let changePercent = 0;
    if (previousVal !== 0) {
      changePercent = ((latestVal - previousVal) / Math.abs(previousVal)) * 100;
    }
    
    return { latest: latestVal, previous: previousVal, changePercent };
  };

  const rlData = getValues(receitaLíquida);
  const lbData = getValues(lucroBruto);
  const llData = getValues(lucroLíquido);

  // Compute Margins
  const latestMargemLiquida = rlData.latest !== 0 ? (llData.latest / rlData.latest) * 100 : 0;
  const previousMargemLiquida = numPeriodos > 1 && rlData.previous !== 0 ? (llData.previous / rlData.previous) * 100 : 0;
  const margemLiquidaChange = previousMargemLiquida !== 0 ? latestMargemLiquida - previousMargemLiquida : 0;

  // Formatting currency helper (BRL)
  const formatBRL = (val: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    }).format(val * 1000); // Assume the values are in thousands, format as full BRL
  };

  return (
    <div id="metrics-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Receita Líquida Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
          <div className="p-2.5 bg-sky-50 text-sky-800 rounded-lg">
            <DollarSign className="w-5 h-5" />
          </div>
          {numPeriodos > 1 && (
            <span
              className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                rlData.changePercent >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {rlData.changePercent >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {Math.abs(rlData.changePercent).toFixed(1)}%
            </span>
          )}
        </div>
        <div className="mt-4">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Receita Líquida ({latestPeriodo})</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{formatBRL(rlData.latest)}</h3>
          {numPeriodos > 1 && (
            <p className="text-xs text-slate-400 mt-1.5">
              Ref. {formatBRL(rlData.previous)} em {previousPeriodo}
            </p>
          )}
        </div>
      </div>

      {/* Lucro Bruto Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
          <div className="p-2.5 bg-slate-100 text-slate-800 rounded-lg">
            <PieChart className="w-5 h-5" />
          </div>
          {numPeriodos > 1 && lucroBruto && (
            <span
              className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                lbData.changePercent >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {lbData.changePercent >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {Math.abs(lbData.changePercent).toFixed(1)}%
            </span>
          )}
        </div>
        <div className="mt-4">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Lucro Bruto ({latestPeriodo})</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">
            {lucroBruto ? formatBRL(lbData.latest) : "Não Declarado"}
          </h3>
          {numPeriodos > 1 && lucroBruto && (
            <p className="text-xs text-slate-400 mt-1.5">
              Ref. {formatBRL(lbData.previous)} em {previousPeriodo}
            </p>
          )}
        </div>
      </div>

      {/* Lucro Líquido Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
          <div className="p-2.5 bg-sky-900 text-sky-100 rounded-lg">
            <ShieldAlert className="w-5 h-5" />
          </div>
          {numPeriodos > 1 && (
            <span
              className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                llData.changePercent >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {llData.changePercent >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {Math.abs(llData.changePercent).toFixed(1)}%
            </span>
          )}
        </div>
        <div className="mt-4">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Lucro Líquido ({latestPeriodo})</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{formatBRL(llData.latest)}</h3>
          {numPeriodos > 1 && (
            <p className="text-xs text-slate-400 mt-1.5">
              Ref. {formatBRL(llData.previous)} em {previousPeriodo}
            </p>
          )}
        </div>
      </div>

      {/* Margem Líquida Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
          <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-lg">
            <Percent className="w-5 h-5" />
          </div>
          {numPeriodos > 1 && (
            <span
              className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                margemLiquidaChange >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {margemLiquidaChange >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {Math.abs(margemLiquidaChange).toFixed(1)} pp
            </span>
          )}
        </div>
        <div className="mt-4">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Margem Líquida ({latestPeriodo})</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{latestMargemLiquida.toFixed(1)}%</h3>
          {numPeriodos > 1 && (
            <p className="text-xs text-slate-400 mt-1.5">
              Ref. {previousMargemLiquida.toFixed(1)}% em {previousPeriodo}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
