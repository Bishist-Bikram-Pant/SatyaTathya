import { AnalysisResponse, SearchResponse, StatsResponse, ApiError } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      detail: response.statusText,
    }));
    throw new ApiError(response.status, error.detail || 'API request failed');
  }
  return response.json();
}

export const api = {
  /**
   * Analyze a video URL for fact-checking
   */
  async analyzeUrl(url: string): Promise<AnalysisResponse> {
    const response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    return handleResponse<AnalysisResponse>(response);
  },

  /**
   * Search for similar claims
   */
  async searchClaims(query: string): Promise<SearchResponse> {
    const response = await fetch(`${API_BASE_URL}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    return handleResponse<SearchResponse>(response);
  },

  /**
   * Get system statistics
   */
  async getStats(): Promise<StatsResponse> {
    const response = await fetch(`${API_BASE_URL}/api/stats`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    return handleResponse<StatsResponse>(response);
  },

  /**
   * Clear cache (admin only)
   */
  async clearCache(): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE_URL}/api/cache/clear`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return handleResponse<{ status: string; message: string }>(response);
  },

  /**
   * Check API health
   */
  async health(): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    return handleResponse<{ message: string }>(response);
  },
};
