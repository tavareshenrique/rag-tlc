# RAG TLC

API de **Retrieval-Augmented Generation** que indexa PDFs e responde perguntas em português com base só no que está nos documentos.

Você envia um PDF, a API quebra o texto em pedaços, gera embeddings e guarda tudo no Qdrant. Na hora da pergunta, ela busca os trechos mais parecidos e o modelo responde citando as fontes.

## Como funciona

```text
PDF  →  chunks  →  embeddings  →  Qdrant
                                      ↓
pergunta  →  embedding  →  top-K  →  gpt-4o-mini  →  resposta + fontes
```

1. O PDF é extraído página a página.
2. O texto vira chunks de 1000 caracteres, com 200 de sobreposição.
3. Cada chunk vira um vetor com `text-embedding-3-small` (1536 dimensões).
4. Os vetores entram na collection do Qdrant, com similaridade por cosseno.
5. A pergunta segue o mesmo embedding, o Qdrant devolve os chunks mais próximos e o `gpt-4o-mini` responde usando só esse contexto.

Se nada relevante aparecer, a API avisa em vez de inventar.

## Stack

| Peça | Uso |
| --- | --- |
| Node.js, TypeScript, Express 5 | API HTTP |
| LangChain | carga de PDF, split, prompt e streaming |
| OpenAI | embeddings e geração da resposta |
| Qdrant | busca vetorial |
| Multer | upload de PDF (até 20 MB) |

## Pré-requisitos

- Node.js 20+
- Docker
- Uma chave da OpenAI

## Começar

```bash
cp .env.example .env
# preencha OPENAI_API_KEY no .env

docker compose up -d
npm install
npm run dev
```

O Qdrant sobe em `http://localhost:6333`. A API usa a porta do `PORT` no `.env` (o exemplo usa `9999`). Na primeira subida, a collection é criada sozinha se ainda não existir.

## Variáveis de ambiente

| Variável | Padrão | O que faz |
| --- | --- | --- |
| `OPENAI_API_KEY` | — | chave da OpenAI |
| `QDRANT_URL` | `http://localhost:6333` | endereço do Qdrant |
| `QDRANT_COLLECTION` | `documents` | nome da collection |
| `UPLOAD_DIR` | `./uploads` | pasta temporária do upload |
| `PORT` | `3000` | porta da API |

## Endpoints

### `GET /`

Confere se a API está no ar.

```json
{ "message": "RAG TLC API is running" }
```

### `POST /document/upload`

Envia um PDF (`multipart/form-data`, campo `file`). Só aceita `application/pdf`, até 20 MB. O arquivo temporário é apagado depois da indexação.

```bash
curl -X POST http://localhost:9999/document/upload \
  -F "file=@./contrato.pdf"
```

```json
{
  "success": true,
  "documentId": "8f1c…",
  "chunksCount": 42,
  "message": "Document uploaded successfully"
}
```

### `POST /query`

Pergunta sobre os documentos já indexados.

```bash
curl -X POST http://localhost:9999/query \
  -H "Content-Type: application/json" \
  -d '{ "question": "Qual é o prazo de vigência?", "topK": 3 }'
```

`topK` é opcional e vale `3` se você não mandar.

```json
{
  "question": "Qual é o prazo de vigência?",
  "answer": "O contrato vale por 12 meses [1].",
  "sources": [
    { "fileName": "contrato.pdf", "page": 2, "score": 0.84 }
  ]
}
```

A resposta cita os trechos no formato `[1]`, `[2]`, `[3]`.

### `POST /query/stream`

Mesma pergunta, em Server-Sent Events. O primeiro evento traz as fontes; os seguintes trazem os tokens da resposta.

```bash
curl -N -X POST http://localhost:9999/query/stream \
  -H "Content-Type: application/json" \
  -d '{ "question": "Qual é o prazo de vigência?", "topK": 3 }'
```

```text
data: {"type":"sources","content":[{"fileName":"contrato.pdf","page":2,"score":0.84}]}

data: {"type":"token","content":"O contrato "}

data: {"type":"token","content":"vale por 12 meses [1]."}

data: [DONE]
```

## Estrutura

```text
src/
  index.ts                  servidor e bootstrap do Qdrant
  config.ts                 variáveis de ambiente
  routes/
    documentRouter.ts       upload
    queryRouter.ts          pergunta e stream
  services/
    document.ts             PDF → chunks → embeddings → Qdrant
    query.ts                busca dos chunks mais próximos
    rag.ts                  prompt, resposta e streaming
    openai.ts               embeddings e modelo
    qdrant.ts               client e criação da collection
docker-compose.yml          Qdrant local
```
