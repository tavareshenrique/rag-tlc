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

import { searchDocuments } from "./services/query.js";

async function main() {
  console.log("Iniciando a busca de documentos...");

  const result = await searchDocuments({
    question: "Qual a receita liquida da Nike em 2022?",
    topK: 3,
  });

  console.log("Resultado da busca:", result);
}

main();
