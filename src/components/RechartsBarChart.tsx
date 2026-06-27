import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { AuditData, DREItem } from "../types";

interface RechartsBarChartProps {
  auditData: AuditData;
}

export default function RechartsBarChart({ auditData }: RechartsBarChartProps) {
  const { periodos, dre } = auditData;

  // Keyword helper to map lines
  const findAccount = (keywords: string[]): DREItem | undefined => {
    return dre.find((item) => {
      const name = item.rubrica.toLowerCase();
      return keywords.every((kw) => name.includes(kw));
    });
  };

  const receitaLíquida = findAccount(["receita", "líquida"]) || findAccount(["receita", "liquida"]) || findAccount(["receita", "operacional"]) || dre[0];
  const lucroBruto = findAccount(["lucro", "bruto"]) || findAccount(["bruto"]);
  const lucroLíquido = findAccount(["lucro", "líquido"]) || findAccount(["lucro", "liquido"]) || findAccount(["resultado", "líquido"]) || dre[dre.length - 1];

  // Map data to Recharts format
  const chartData = periodos.map((periodo, idx) => {
    return {
      periodo,
      "Receita Líquida": receitaLíquida?.valores[idx] ?? 0,
      "Lucro Bruto": lucroBruto?.valores[idx] ?? 0,
      "Lucro Líquido": lucroLíquido?.valores[idx] ?? 0
    };
  });

  // Custom Formatter for Tooltip
  const formatTooltip = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0
    }).format(value * 1000); // Format in full currency value
  };

  // Custom Formatter for Y-Axis labels
  const formatYAxis = (value: number) => {
    if (Math.abs(value) >= 1000) {
      return `R$ ${(value / 1000).toFixed(0)}M`;
    }
    return `R$ ${value.toFixed(0)}mil`;
  };

  return (
    <div id="financial-evolution-chart" className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Evolução dos Indicadores de Resultado</h3>
          <p className="text-xs text-slate-500 mt-0.5">Comparativo nominal dos resultados operacionais e líquidos obtidos no período</p>
        </div>
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="periodo"
              tickLine={false}
              axisLine={{ stroke: "#e2e8f0" }}
              tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#64748b", fontSize: 11 }}
              tickFormatter={formatYAxis}
              dx={-5}
            />
            <Tooltip
              formatter={formatTooltip}
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "none",
                borderRadius: "8px",
                color: "#f8fafc",
                fontSize: "12px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
              }}
              labelStyle={{ fontWeight: "bold", marginBottom: "4px", color: "#38bdf8" }}
              cursor={{ fill: "#f1f5f9", opacity: 0.6 }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              iconSize={8}
              tick={{ fontSize: 12 }}
              wrapperStyle={{ paddingTop: "15px", fontSize: "12px", fontWeight: 500 }}
            />
            {/* Receita Líquida: Marine Blue */}
            <Bar
              dataKey="Receita Líquida"
              fill="#0f172a"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
            {/* Lucro Bruto: Soft Slate/Gray */}
            <Bar
              dataKey="Lucro Bruto"
              fill="#64748b"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
            {/* Lucro Líquido: Accent Sky Blue */}
            <Bar
              dataKey="Lucro Líquido"
              fill="#0284c7"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
