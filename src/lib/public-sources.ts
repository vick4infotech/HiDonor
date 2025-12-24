export type PublicSource = {
  name: string;
  url: string;
  note: string;
};

export const CURATED_PUBLIC_SOURCES: PublicSource[] = [
  {
    name: "USAID Funding Opportunities",
    url: "https://www.usaid.gov/work-usaid/get-grant-or-contract/funding-opportunities",
    note: "Official USAID portal for grants and contracts.",
  },
  {
    name: "European Commission (Funding & Tenders)",
    url: "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/home",
    note: "EU institutional funding opportunities.",
  },
  {
    name: "UNDP Procurement Notices / Funding",
    url: "https://procurement-notices.undp.org/",
    note: "UNDP opportunities (varies by program).",
  },
  {
    name: "World Bank Projects & Operations",
    url: "https://projects.worldbank.org/",
    note: "Public projects database (use for context and partnership alignment).",
  },
  {
    name: "GAVI Opportunities",
    url: "https://www.gavi.org/",
    note: "Official site; opportunities vary by program window.",
  },
];

export type SearchProvider = {
  name: string;
  search: (query: string) => Promise<
    { title: string; sourceUrl: string; timestamp: string; summary: string }[]
  >;
};

/**
 * Stub provider to satisfy MVP boundary: no uncontrolled scraping.
 * Returns curated links + a small deterministic set of examples.
 */
export const StubSearchProvider: SearchProvider = {
  name: "CuratedLinksStub",
  async search(query: string) {
    const now = new Date(0).toISOString(); // deterministic timestamp
    const q = query.trim() || "funding";
    return CURATED_PUBLIC_SOURCES.slice(0, 4).map((s) => ({
      title: `${s.name} — start here for "${q}"`,
      sourceUrl: s.url,
      timestamp: now,
      summary: s.note,
    }));
  },
};
