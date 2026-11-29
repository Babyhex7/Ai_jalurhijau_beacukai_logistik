import { pagesToPrompt } from "@/lib/document-parser/pdf";
import { EXTRACTION_SYSTEM_PROMPT, parseAndValidateExtraction } from "../schema";
import type { DocumentExtractionProvider, ExtractionInput, ExtractionOutput } from "./types";

const DEFAULT_BASE_URL = "https://api.netra.sh/v1";
const DEFAULT_MODEL = "qwen3.6-35b";
const TIMEOUT_MS = 35_000;

/**
 * Netra Runtime private/managed OpenAI-compatible inference provider.
 * Uses the extracted PDF text layer so confidential documents can be processed
 * on a private inference endpoint without sending raw files to public clouds.
 */
export class NetraProvider implements DocumentExtractionProvider {
  readonly id = "netra" as const;
  readonly label = "Private Runtime — Netra";

  get baseUrl(): string {
    return (process.env.NETRA_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
  }

  get model(): string {
    return process.env.NETRA_MODEL?.trim() || DEFAULT_MODEL;
  }

  isConfigured(): boolean {
    return Boolean(process.env.NETRA_API_KEY?.trim());
  }

  async extract(input: ExtractionInput): Promise<ExtractionOutput> {
    const apiKey = process.env.NETRA_API_KEY?.trim();
    if (!apiKey) throw new Error("NETRA_API_KEY is not configured — Private Runtime integration pending");
    if (!input.parsed.hasTextLayer) {
      throw new Error("PDF has no text layer; OCR preprocessing is required for text-only private runtime");
    }

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model: this.model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
          {
            role: "user",
            content: `Uploaded slot: ${input.slotType}\nFilename: ${input.fileName}\n\nDocument text:\n${pagesToPrompt(input.parsed)}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Netra Runtime HTTP ${res.status}: ${detail.slice(0, 180)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error("Netra Runtime returned an empty response");

    const validated = parseAndValidateExtraction(text, input.parsed.pageCount);
    return {
      detectedType: validated.detectedType,
      fields: validated.fields,
      method: "netra",
      model: this.model,
    };
  }
}
