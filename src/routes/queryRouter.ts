import { Router } from "express";
import { generateRagResponse } from "../services/rag.js";

export const queryRouter = Router();

queryRouter.post("/", async (req, res) => {
  const { question, topK } = req.body;

  try {
    const response = await generateRagResponse({ question, topK });

    res.status(200).json(response);
  } catch (error) {
    console.error("Erro ao processar a consulta:", error);
    res.status(500).json({ error: "Failed to generate RAG result" });
  }
});
