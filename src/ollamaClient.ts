import axios from "axios";
import { CONFIG } from "./config";

export async function ollamaRun(prompt: string, model?: string) {
  const url = `${CONFIG.ollamaBase}/api/generate`;
  const body = {
    model: model || CONFIG.ollamaModel,
    prompt,
    max_tokens: 1024,
    temperature: 0.2
  };
  const resp = await axios.post(url, body, { timeout: 120000 });
  // Ollama streaming vs non-streaming differences — here assume text in data.output
  return resp.data?.choices?.[0]?.message?.content ?? (resp.data?.output || "");
}
