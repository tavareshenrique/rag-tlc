import { QdrantClient } from "@qdrant/js-client-rest";
import { config } from "../config.js";

export const qdrantClient = new QdrantClient({
  url: config.qdrant.url,
});

//criar uma coleção no Qdrant sempre que inicializar nossa api
export async function initQdrantCollection() {
  const collections = await qdrantClient.getCollections();

  // verificar se existe a coleção na listagem
  const exists = collections.collections.find(
    (col) => col.name === config.qdrant.collection.name,
  );

  if (!exists) {
    // criar a collection
    await qdrantClient.createCollection(config.qdrant.collection.name, {
      vectors: {
        size: 1536, // tamanho tem que estar alinhado com o embedding que a openAI trabalha
        distance: "Cosine", // distância que será usada para calcular a similaridade entre os vetores
      },
    });

    console.log(
      `Collection ${config.qdrant.collection.name} created successfully`,
    );
  } else {
    console.log(`Collection ${config.qdrant.collection.name} already exists`);
  }
}
