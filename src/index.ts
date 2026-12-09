import express from "express";
import fs from "node:fs";

import { queryRouter } from "./routes/queryRouter.js";
import { documentRouter } from "./routes/documentRouter.js";

import { config } from "./config.js";
import { initQdrantCollection } from "./services/qdrant.js";

const app = express();
const port = config.server.port;

app.use(express.json());

app.get("/", (_, res) =>
  res.json({
    message: "RAG TLC API is running",
  }),
);

app.use("/query", queryRouter);

app.use("/document", documentRouter);

if (!fs.existsSync(config.uploads.directory)) {
  fs.mkdirSync(config.uploads.directory, { recursive: true });
  console.log(`Upload directory created at ${config.uploads.directory}`);
}

async function start() {
  try {
    await initQdrantCollection();

    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}
