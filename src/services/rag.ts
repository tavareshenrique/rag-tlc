import { llm } from "./openai.js";
import { searchDocuments } from "./query.js";
import { type QueryRequest, type RagResponse } from "../types.js";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

const PROMPT_TEMPLATE = ChatPromptTemplate.fromMessages([
  [
    "system",
    `
      Você é um assistente de IA que responde perguntas com base em documentos fornecidos.

      Regras:
      - Use apenas as informações dos documentos para responder.
      - Se a informação não estiver nos documentos, responda: "Desculpe, não consegui encontrar informações relevantes para sua pergunta."
      - Forneça respostas concisas e diretas.
      - Cite as fontes usadas na resposta no formato: [1], [2], [3], etc.
      - Responda em português brasileiro.
    `,
  ], // Instruções do sistema
  [
    "user",
    `
      CONTEXT: 
      {context}
      QUESTION: 
      {question}
      ANSWER:
    `,
  ], // Context/Mensagem do usuário
]);

export async function generateRagResponse({
  question,
  topK = 3,
}: QueryRequest): Promise<RagResponse> {
  const searchResults = await searchDocuments({ question, topK });

  if (searchResults.answer.length === 0) {
    return {
      question,
      answer:
        "Desculpe, não consegui encontrar informações relevantes para sua pergunta.",
      sources: [],
    };
  }

  // Construir o contexto a partir dos resultados de busca
  const context = searchResults.answer
    .map((item, idx) => `[${idx + 1}]: ${item.text}`)
    .join("\n\n");

  // Chain de prompts para gerar a resposta
  const chains = PROMPT_TEMPLATE.pipe(llm).pipe(new StringOutputParser());

  const answer = await chains.invoke({
    context,
    question,
  });

  // Extrair as respostas e formatar
  const sources = searchResults.answer.map((item) => ({
    fileName: item.metadata.fileName,
    score: item.score,
    ...(item.metadata.page !== undefined ? { page: item.metadata.page } : {}),
  }));

  return {
    question,
    answer,
    sources,
  };
}
