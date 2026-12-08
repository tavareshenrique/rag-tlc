import { config } from "../config.js";
import { qdrantClient } from "./qdrant.js";
import { embeddings } from "./openai.js";
import type { QueryRequest, QueryResponse, SearchResult } from "../types.js";

// função: recuperar chunks relevantes a partir de uma query
export async function searchDocuments({
  question,
  topK = 3,
}: QueryRequest): Promise<QueryResponse> {
  // 1. Geração do embedding da query
  const queryEmbedding = await embeddings.embedQuery(question);

  // 2. Busca nos chunks relevantes
  const results = await qdrantClient.query(config.qdrant.collection.name, {
    query: queryEmbedding,
    limit: topK,
    with_payload: true,
  });

  // 3. Processamento dos resultados
  const answer: SearchResult[] = results.points.map((result) => {
    const payload = result.payload ?? {};
    const page = payload.page;

    return {
      id: String(result.id),
      text: payload?.text as string,
      score: result.score,
      metadata: {
        documentId: payload.documentId as string,
        fileName: payload.fileName as string,
        chunkIndex: payload.chunkIndex as number,
        ...(typeof page === "number" ? { page } : {}),
      },
    };
  });

  return {
    answer,
    question,
    countChunks: answer.length,
  };
}
