import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import router from "./routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));

app.use("/api", router);

app.get("/health", (req, res) => {
  res.json({ status: "AKSH SYSTEM LIVE", timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`AKSH Sovereign Node active on port ${PORT}`);
});
