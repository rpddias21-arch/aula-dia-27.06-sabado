import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enforce JSON parsing with a limit (to handle larger financial texts)
  app.use(express.json({ limit: "10mb" }));

  // API Route for structuring & calculation (Call 1)
  app.post("/api/analyze-dre", async (req, res) => {
    try {
      const { text } = req.body;
      const apiKey = (req.headers["x-gemini-api-key"] as string) || process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey.trim() === "") {
        return res.status(401).json({
          error: "Chave API do Gemini não fornecida. Insira a sua chave no painel de configurações antes de iniciar."
        });
      }

      if (!text || text.trim() === "") {
        return res.status(400).json({ error: "O texto do documento contábil está vazio ou não pôde ser extraído." });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `Você é um Analista Financeiro Sênior. Analise as demonstrações contábeis anexadas. Retorne APENAS um objeto JSON válido (sem markdown de código) com a seguinte estrutura exata:
{
  "periodos": ["string"],
  "dre": [ { "rubrica": "string", "valores": [number], "analiseVertical": [number] } ],
  "divergenciasEncontradas": ["string"],
  "dadosFaltantes": ["string"]
}
Regras: A base 100% da análise vertical deve ser a Receita Líquida (ou Receita Operacional Líquida). Não invente dados sob nenhuma hipótese. Se algo faltar, liste em dadosFaltantes como 'Indeterminado'.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { text: prompt },
          { text: `Documento contábil extraído:\n\n${text}` }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              periodos: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Lista de períodos/anos analisados ordenados do mais antigo para o mais recente (ex: ['2023', '2024'])"
              },
              dre: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    rubrica: { type: Type.STRING, description: "Nome da conta ou rubrica (ex: Receita Líquida, Custo de Vendas, Lucro Bruto, Despesas Operacionais, Lucro Líquido)" },
                    valores: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "Valores numéricos correspondentes a cada período listado em 'periodos' (na mesma ordem)" },
                    analiseVertical: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "Porcentagens da análise vertical correspondente a cada período. Receita Líquida deve ser 100." }
                  },
                  required: ["rubrica", "valores", "analiseVertical"]
                }
              },
              divergenciasEncontradas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Problemas aritméticos, divergências de balanço ou inconsistências identificadas nos números"
              },
              dadosFaltantes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Itens, rubricas obrigatórias ou períodos que não foram encontrados no texto"
              }
            },
            required: ["periodos", "dre", "divergenciasEncontradas", "dadosFaltantes"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("A API do Gemini retornou uma resposta vazia.");
      }

      const parsedJson = JSON.parse(responseText.trim());
      res.json(parsedJson);

    } catch (error: any) {
      console.error("Erro na Chamada 1 (Análise DRE):", error);
      const status = error.status || error.statusCode || 500;
      let errorMsg = error.message || "Erro desconhecido na chamada da API";
      if (status === 429) {
        errorMsg = "Limite da API gratuita atingido. Aguarde 1 minuto e tente novamente.";
      }
      res.status(status).json({ error: errorMsg });
    }
  });

  // API Route for executive synthesis (Call 2)
  app.post("/api/synthesize", async (req, res) => {
    try {
      const { dreJson } = req.body;
      const apiKey = (req.headers["x-gemini-api-key"] as string) || process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey.trim() === "") {
        return res.status(401).json({
          error: "Chave API do Gemini não fornecida. Insira a sua chave no painel de configurações antes de iniciar."
        });
      }

      if (!dreJson) {
        return res.status(400).json({ error: "Os dados da análise DRE (JSON) estão ausentes." });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `Com base neste JSON contábil estruturado a partir de demonstrações financeiras, atue como um auditor/consultor financeiro sênior e gere um Resumo Executivo focado no gestor da empresa. Retorne APENAS um objeto JSON com a seguinte estrutura:
{
  "margensEComposicao": ["string"],
  "riscosEAlertas": ["string"],
  "recomendacoes": ["string"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { text: prompt },
          { text: `Dados Contábeis Estruturados:\n\n${JSON.stringify(dreJson, null, 2)}` }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              margensEComposicao: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Análise qualitativa e quantitativa das margens (Bruta, Operacional, Líquida), evolução de receita e estrutura de custos."
              },
              riscosEAlertas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Riscos operacionais, financeiros (como aumento desproporcional de despesas) e inconsistências identificadas."
              },
              recomendacoes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Ações estratégicas, corretivas ou de otimização operacional direcionadas para o CEO/Diretoria."
              }
            },
            required: ["margensEComposicao", "riscosEAlertas", "recomendacoes"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("A API do Gemini retornou uma resposta vazia.");
      }

      const parsedJson = JSON.parse(responseText.trim());
      res.json(parsedJson);

    } catch (error: any) {
      console.error("Erro na Chamada 2 (Síntese Executiva):", error);
      const status = error.status || error.statusCode || 500;
      let errorMsg = error.message || "Erro desconhecido na chamada da API";
      if (status === 429) {
        errorMsg = "Limite da API gratuita atingido. Aguarde 1 minuto e tente novamente.";
      }
      res.status(status).json({ error: errorMsg });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
