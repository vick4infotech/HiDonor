import type { NGODoc } from "@/lib/types";

export type DocChunk = {
  docId: string;
  docName: string;
  text: string;
};

export function chunkText(text: string, chunkSize = 420, overlap = 80): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const out: string[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const end = Math.min(cleaned.length, i + chunkSize);
    out.push(cleaned.slice(i, end));
    if (end === cleaned.length) break;
    i = Math.max(0, end - overlap);
  }
  return out;
}

export function docsToChunks(docs: NGODoc[]): DocChunk[] {
  const chunks: DocChunk[] = [];
  for (const d of docs) {
    if (d.kind !== "text" || !d.content) continue;
    const parts = chunkText(d.content);
    for (const p of parts) {
      chunks.push({ docId: d.id, docName: d.name, text: p });
    }
  }
  return chunks;
}

function scoreChunk(chunk: string, keywords: string[]) {
  const lower = chunk.toLowerCase();
  let score = 0;
  for (const k of keywords) {
    const kk = k.toLowerCase().trim();
    if (!kk) continue;
    if (lower.includes(kk)) score += 3;
  }
  // mild boost for length (avoid tiny)
  score += Math.min(2, Math.floor(chunk.length / 200));
  return score;
}

export function findBestSnippets(args: {
  docs: NGODoc[];
  keywords: string[];
  limit?: number;
}): { docId: string; docName: string; snippet: string }[] {
  const { docs, keywords, limit = 2 } = args;
  const chunks = docsToChunks(docs);
  const ranked = chunks
    .map((c) => ({ c, score: scoreChunk(c.text, keywords) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => ({ docId: x.c.docId, docName: x.c.docName, snippet: x.c.text }));

  return ranked;
}
