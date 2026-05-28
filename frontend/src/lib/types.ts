// API Response Types

export interface Evidence {
  domain?: string;
  stance?: string;
  relevance?: number;
  similarity?: number;
  confidence?: number;
  source_weight?: number;
  method?: string;
  reasoning?: string;
  evidence_quote?: string;
  title?: string;
  url?: string;
  [key: string]: unknown;
}

export interface Verification {
  verdict?: string;
  neutrosophic?: {
    T: number; // Truth
    I: number; // Indeterminacy
    F: number; // Falsehood
  };
  findings?: string;
  evidence?: (string | Evidence)[];
}

export interface AnalysisData {
  core_news_claim?: string;
  spoken_claim?: string;
  written_claim?: string;
  context?: string;
  truth_score?: number;
  verification?: Verification;
  [key: string]: unknown;
}

export interface AnalysisResponse {
  status: string;
  match_type: 'url_cache' | 'visual_hash_cache' | 'ai_analysis';
  data: AnalysisData;
}

export interface SearchResult {
  claim: string;
  url?: string;
  similarity_score?: number;
  metadata?: Record<string, unknown>;
}

export interface SearchResponse {
  status: string;
  query: string;
  results: SearchResult[];
  count: number;
}

export interface StatsResponse {
  total_analyses: number;
  chroma_vectors: number;
  verdicts: {
    likely_true: number;
    likely_false: number;
    uncertain: number;
  };
}

export interface ApiError {
  detail?: string;
  message?: string;
}
