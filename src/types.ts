export type SearchResult = {
  id: string;
  text: string;
  score: number;
  metadata: {
    documentId: string;
    fileName: string;
    page?: number;
    chunkIndex: number;
  };
};

export interface UploadResponse {
  success: boolean;
  documentId: string;
  chunksCount: number;
  message?: string;
}

export interface QueryRequest {
  question: string;
  topK?: number; // número de chunks relevantes a retornar
}

export interface QueryResponse {
  question: string;
  answer: SearchResult[];
  countChunks: number;
}

type Source = {
  fileName: string;
  page?: number;
  score: number;
};

export interface RagResponse {
  question: string;
  answer: string;
  sources: Source[];
  tokensUsed?: number;
}
