import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type AiGenerationFeature = "skin" | "seo" | "page-enhancement";

export type AiGenerationLogStage =
  | "json_parse"
  | "zod_validation"
  | "empty_response"
  | "empty_tokens"
  | "empty_blocks"
  | "upstream_error";

export type AiGenerationDebugEntry = {
  timestamp: string;
  feature: AiGenerationFeature;
  stage: AiGenerationLogStage;
  model?: string;
  rawContent?: string;
  parseError?: string;
  zodIssues?: unknown;
  upstreamError?: string;
  context?: Record<string, unknown>;
};

function isTruthyEnv(value: string | undefined): boolean {
  const normalized = value?.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes";
}

export function isAiGenerationDebugLogEnabled(): boolean {
  return isTruthyEnv(process.env.AI_GENERATION_DEBUG_LOG);
}

function logDirectory(feature: AiGenerationFeature): string {
  return path.join(process.cwd(), ".logs", "ai-generation", feature);
}

function logFilename(timestamp: string): string {
  const safe = timestamp.replace(/[:.]/g, "-");
  return `ai-response-${safe}.json`;
}

/** Persist AI output for local debugging when AI_GENERATION_DEBUG_LOG is enabled — never throws. */
export async function writeAiGenerationDebugLog(
  entry: AiGenerationDebugEntry,
): Promise<string | null> {
  if (!isAiGenerationDebugLogEnabled()) {
    return null;
  }

  try {
    const dir = logDirectory(entry.feature);
    await mkdir(dir, { recursive: true });
    const filePath = path.join(dir, logFilename(entry.timestamp));
    await writeFile(filePath, `${JSON.stringify(entry, null, 2)}\n`, "utf8");
    console.error(`[ai-generation:${entry.feature}] Debug log written: ${filePath}`);
    return filePath;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(
      `[ai-generation:${entry.feature}] Failed to write debug log: ${message}`,
    );
    return null;
  }
}
