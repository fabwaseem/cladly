import "server-only";

import OpenAI from "openai";

import { isAiEnabled } from "@/lib/ai/config";

export class AiNotConfiguredError extends Error {
  constructor() {
    super("OpenAI API key is not configured");
    this.name = "AiNotConfiguredError";
  }
}

export class AiGenerationError extends Error {
  code: string;

  constructor(code: string, message?: string) {
    super(message ?? code);
    this.name = "AiGenerationError";
    this.code = code;
  }
}

/** Custom OpenAI-compatible API base URL (OpenRouter, Azure gateway, local proxy, etc.). */
export function getOpenAIBaseURL(): string | undefined {
  const base =
    process.env.OPENAI_BASE_URL?.trim() ??
    process.env.OPENAI_API_BASE?.trim();
  return base || undefined;
}

export function getOpenAIClient(): OpenAI | null {
  if (!isAiEnabled()) return null;

  const apiKey = process.env.OPENAI_API_KEY!.trim();

  const baseURL = getOpenAIBaseURL();

  return new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
    timeout: 120_000,
    maxRetries: 2,
  });
}

export function requireOpenAIClient(): OpenAI {
  const client = getOpenAIClient();
  if (!client) throw new AiNotConfiguredError();
  return client;
}

export function getOpenAIModel(): string {
  return process.env.OPENAI_MODEL?.trim() || "gpt-5.4-mini";
}
