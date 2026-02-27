export type Stage = "Pre-Seed" | "Seed" | "Series A" | "Series B" | "Series C" | "Growth" | "Public" | "Acquired" | "Unknown";

export interface Source {
  url: string;
  timestamp: string;
}

export interface EnrichmentData {
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  signals: string[];
  sources: Source[];
}

export interface Company {
  id: string;
  name: string;
  website: string;
  sector: string;
  stage: Stage;
  geography: string;
  enrichmentData?: EnrichmentData;
  notes?: string;
}

export interface List {
  id: string;
  name: string;
  companyIds: string[];
}

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  sector: string;
  stage: string;
  geography: string;
}
