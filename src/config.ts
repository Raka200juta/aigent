import dotenv from "dotenv";
dotenv.config();

export const CONFIG = {
  ollamaBase: process.env.OLLAMA_BASE || "http://localhost:11434",
  ollamaModel: process.env.OLLAMA_MODEL || "codellama:latest",
  openAiKey: process.env.OPENAI_API_KEY || "",
  openAiModel: process.env.OPENAI_MODEL || "gpt-4o",
  sessionDir: process.env.SESSION_DIR || "./sessions",
  whitelist: (process.env.WHITELIST || "ping,traceroute,ssh,nmap,curl,scp,rsync").split(",").map(s=>s.trim())
};
