// import { config } from "./config.js";

// import express from "express";

// const app = express();
// const port = config.server.port;

// app.get("/", (req, res) => res.json({
//   message: "RAG TLC API is running"
// }));

// app.listen(port, () => {
//   console.log(`Server is running at http://localhost:${port}`);
// })

import path from "node:path";
import { processDocument } from "./services/document.js";
import { initQdrantCollection } from "./services/qdrant.js";

async function main() {
  console.log("Starting RAG TLC API...");

  try {
    console.log("Inicializando  coleção Qdrant...");
    await initQdrantCollection();

    const pdfPath = path.resolve(
      import.meta.dirname,
      "upload/nike-10k-2023.pdf",
    );
    const fileName = "nike-10k-2023.pdf";
    console.log("Processando documento PDF...");

    const startTime = Date.now();
    const result = await processDocument(pdfPath, fileName);
    const duration = Date.now() - startTime;

    console.log(`Tempo de processamento: ${duration}ms`);
    console.log("Documento PDF processado com sucesso:", result);
  } catch (error) {
    console.error("Error starting RAG TLC API:", error);
    process.exit(1);
  }
}

main();
