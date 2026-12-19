import OpenAI from "openai";

export interface AiConfig {
  baseURL: string;
  apiKey: string | undefined;
  model: string;
}

export const getConfig = (
  env: Record<string, string | undefined> = process.env,
): AiConfig => ({
  baseURL: env.NEBIUS_BASE_URL || "https://api.tokenfactory.nebius.com/v1/",
  apiKey: env.NEBIUS_API_KEY,
  model: env.NEBIUS_VISION_MODEL || "Qwen/Qwen2.5-VL-72B-Instruct",
});

export const createClient = (cfg: AiConfig): OpenAI =>
  new OpenAI({
    baseURL: cfg.baseURL,
    apiKey: cfg.apiKey,
    timeout: 25_000,
    maxRetries: 0,
  });
