/**
 * Utility for client-side text extraction from uploaded TXT or PDF files.
 */

export async function extractTextFromFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fileType = file.type || "";
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".txt") || fileType === "text/plain") {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => {
        reject(new Error("Falha ao ler o arquivo de texto."));
      };
      reader.readAsText(file);
    } else if (fileName.endsWith(".pdf") || fileType === "application/pdf") {
      const reader = new FileReader();
      reader.onload = async function () {
        try {
          const typedarray = new Uint8Array(this.result as ArrayBuffer);
          const pdfjsLib = (window as any).pdfjsLib;
          if (!pdfjsLib) {
            throw new Error(
              "A biblioteca PDF.js não foi carregada no navegador. Por favor, verifique sua conexão com a internet."
            );
          }
          
          // Configure the worker Source properly
          pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
            
          const loadingTask = pdfjsLib.getDocument(typedarray);
          const pdf = await loadingTask.promise;
          let text = "";
          
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const strings = content.items.map((item: any) => item.str);
            text += strings.join(" ") + "\n";
          }
          
          if (!text.trim()) {
            throw new Error(
              "O arquivo PDF carregado parece estar em branco ou contém apenas imagens escaneadas sem OCR."
            );
          }
          
          resolve(text);
        } catch (err: any) {
          reject(new Error(`Erro ao extrair texto do PDF: ${err.message}`));
        }
      };
      reader.onerror = () => {
        reject(new Error("Falha ao carregar o arquivo PDF."));
      };
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error("Formato de arquivo não suportado. Carregue um arquivo .txt ou .pdf."));
    }
  });
}
