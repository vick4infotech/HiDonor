export type DocKind = "text" | "pdf";

export type NGODoc = {
  id: string;
  name: string;
  kind: DocKind;
  content?: string; // present for text/md
  note?: string; // for pdf guidance / warnings
  size: number;
  addedAt: string;
};
