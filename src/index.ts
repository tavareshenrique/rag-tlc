import { config } from "./config.js";

import express from "express";
import { queryRouter } from "./routes/queryRouter.js";

const app = express();
const port = config.server.port;

app.use(express.json());

app.get("/", (req, res) =>
  res.json({
    message: "RAG TLC API is running",
  }),
);

app.use("/query", queryRouter);

app.use("/document", () => {});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
