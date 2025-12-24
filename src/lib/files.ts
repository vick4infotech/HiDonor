import type { NGODoc } from "@/lib/types";
import { nanoid } from "nanoid";

export const SUPPORTED_TEXT_EXT = [".txt", ".md", ".markdown"];

export function isPdfFile(name: string) {
  return name.toLowerCase().endsWith(".pdf");
}

export function isSupportedTextFile(name: string) {
  const lower = name.toLowerCase();
  return SUPPORTED_TEXT_EXT.some((e) => lower.endsWith(e));
}

export function normalizeText(raw: string) {
  return raw.replace(/\r\n/g, "\n").replace(/\t/g, "  ").trim();
}

/**
 * Client-only: parse a File into an NGODoc.
 * Must be called from a "use client" component/hook.
 */
export async function parseClientFile(file: File): Promise<NGODoc> {
  const id = nanoid();
  const addedAt = new Date().toISOString();
  const name = file.name;
  const size = file.size;

  if (isPdfFile(name)) {
    return {
      id,
      name,
      kind: "pdf",
      size,
      addedAt,
      note:
        "PDF detected. For this MVP we don't parse PDFs. Please paste the relevant text into the intake form, or upload a .txt/.md version.",
    };
  }

  if (!isSupportedTextFile(name)) {
    // Still try reading as text for best UX.
  }

  const text = await file.text();
  return {
    id,
    name,
    kind: "text",
    content: normalizeText(text),
    size,
    addedAt,
  };
}
