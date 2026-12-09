import { Router } from "express";
import {
  generateRagResponse,
  generateRagStreamingResponse,
} from "../services/rag.js";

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

queryRouter.post("/stream", async (req, res) => {
  try {
    const startTime = Date.now();

    const { question, topK } = req.body;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    await generateRagStreamingResponse({ question, topK, res });

    const duration = Date.now() - startTime;

    console.log(`Query processed in ${duration}ms`);
  } catch (error) {
    console.error("Error processing query:", error);
    res.status(500).json({ error: "Failed to process query" });
  }
});
