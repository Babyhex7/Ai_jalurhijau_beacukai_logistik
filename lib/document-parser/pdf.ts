import { getDocumentProxy } from "unpdf";

export interface ParsedPdf {
  pageCount: number;
  /** Text lines per page (1-indexed by array position + 1), reconstructed from glyph positions. */
  pages: string[][];
  hasTextLayer: boolean;
}

interface Item {
  str: string;
  x: number;
  y: number;
  w: number;
}

/** Reads the PDF text layer and rebuilds visual lines (items grouped by baseline). */
export async function parsePdf(bytes: Uint8Array): Promise<ParsedPdf> {
  // pdf.js may detach the buffer, so hand it a copy.
  const pdf = await getDocumentProxy(new Uint8Array(bytes));
  const pages: string[][] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const items: Item[] = [];
    for (const it of content.items as Array<{ str?: string; transform?: number[]; width?: number }>) {
      if (!it.str || !it.transform || !it.str.trim()) continue;
      items.push({ str: it.str, x: it.transform[4], y: it.transform[5], w: it.width ?? 0 });
    }
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines: Item[][] = [];
    for (const it of items) {
      const line = lines.find((l) => Math.abs(l[0].y - it.y) < 2.5);
      if (line) line.push(it);
      else lines.push([it]);
    }
    pages.push(
      lines.map((l) =>
        l
          .sort((a, b) => a.x - b.x)
          .map((i) => i.str.trim())
          .join("  "),
      ),
    );
  }
  const closable = pdf as unknown as { destroy?: () => Promise<void>; cleanup?: () => Promise<void> };
  if (typeof closable.destroy === "function") {
    await closable.destroy();
  } else if (typeof closable.cleanup === "function") {
    await closable.cleanup();
  }
  return { pageCount: pages.length, pages, hasTextLayer: pages.some((l) => l.length > 0) };
}

export function pagesToPrompt(parsed: ParsedPdf): string {
  return parsed.pages.map((lines, i) => `=== PAGE ${i + 1} ===\n${lines.join("\n")}`).join("\n\n");
}
