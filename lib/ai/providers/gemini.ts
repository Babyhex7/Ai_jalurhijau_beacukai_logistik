import { EXTRACTION_SYSTEM_PROMPT, GEMINI_RESPONSE_SCHEMA, parseAndValidateExtraction } from "../schema";
import type { DocumentExtractionProvider, ExtractionInput, ExtractionOutput } from "./types";

const DEFAULT_MODEL = "gemini-3.1-flash-lite";
const TIMEOUT_MS = 10_000;

export class GeminiProvider implements DocumentExtractionProvider {
  readonly id = "gemini" as const;
  readonly label = "Cloud AI — Gemini";

  get model(): string {
    return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  }

  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  }

  async extract(input: ExtractionInput): Promise<ExtractionOutput> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

    const base64Pdf = Buffer.from(input.bytes).toString("base64");
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: EXTRACTION_SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              { inlineData: { mimeType: "application/pdf", data: base64Pdf } },
              {
                text: `Extract structured import document fields from this PDF (uploaded in slot: ${input.slotType}). Return JSON matching the schema.`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Gemini API HTTP ${res.status}: ${detail.slice(0, 180)}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini returned an empty response");

    const validated = parseAndValidateExtraction(text, input.parsed.pageCount);
    return {
      detectedType: validated.detectedType,
      fields: validated.fields,
      method: "gemini",
      model: this.model,
    };
  }
}
