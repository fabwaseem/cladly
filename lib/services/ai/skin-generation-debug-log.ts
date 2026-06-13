import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type AiSkinGenerationLogStage =
  | "json_parse"
  | "zod_validation"
  | "empty_response"
  | "empty_tokens"
  | "upstream_error";

export type AiSkinGenerationDebugEntry = {
  timestamp: string;
  stage: AiSkinGenerationLogStage;
  skinId: string;
  description: string;
  model?: string;
  rawContent?: string;
  parseError?: string;
  zodIssues?: unknown;
  upstreamError?: string;
};

function logDirectory(): string {
  return path.join(process.cwd(), ".logs", "ai-skin-generation");
}

export function isAiSkinGenerationDebugLogEnabled(): boolean {
  const value = process.env.AI_SKIN_GENERATION_DEBUG_LOG?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

function logFilename(timestamp: string): string {
  const safe = timestamp.replace(/[:.]/g, "-");
  return `ai-response-${safe}.json`;
}

/** Persist AI output for local debugging when AI_SKIN_GENERATION_DEBUG_LOG is enabled — never throws. */
export async function writeAiSkinGenerationDebugLog(
  entry: AiSkinGenerationDebugEntry,
): Promise<string | null> {
  if (!isAiSkinGenerationDebugLogEnabled()) {
    return null;
  }

  try {
    const dir = logDirectory();
    await mkdir(dir, { recursive: true });
    const filePath = path.join(dir, logFilename(entry.timestamp));
    await writeFile(filePath, `${JSON.stringify(entry, null, 2)}\n`, "utf8");
    console.error(`[ai-skin-generation] Debug log written: ${filePath}`);
    return filePath;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[ai-skin-generation] Failed to write debug log: ${message}`);
    return null;
  }
}
