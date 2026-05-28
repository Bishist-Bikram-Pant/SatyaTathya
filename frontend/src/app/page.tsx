'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { AnalysisData } from '@/lib/types';
import { AnalysisResults } from '@/components/AnalysisResults';
import { StatsPanel } from '@/components/StatsPanel';

// Helper to convert values to strings, handling objects
const toString = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    if ('title' in value) return (value as Record<string, unknown>).title as string;
    if ('reasoning' in value) return (value as Record<string, unknown>).reasoning as string;
    if ('evidence_quote' in value) return (value as Record<string, unknown>).evidence_quote as string;
    return JSON.stringify(value);
  }
  return String(value);
};

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analysisId, setAnalysisId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setAnalysisId('AC-' + Date.now().toString(36).toUpperCase());

    try {
      const response = await api.analyzeUrl(url);
      if (response.status === 'success' && response.data) {
        setResult(response.data);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-margin-mobile md:px-margin-desktop h-20 max-w-max-width mx-auto bg-surface border-b border-outline-variant">
        <div className="font-headline-md text-headline-md font-bold text-on-surface">SATYATATHYA</div>
        <nav className="hidden md:flex gap-lg">
          <a className="font-label-md text-label-md text-primary border-b-2 border-primary pb-1 hover:text-primary transition-colors duration-200" href="#">Dashboard</a>
          <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors duration-200" href="#">Archive</a>
          <a className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors duration-200" href="#">About</a>
        </nav>
        <div className="flex items-center gap-md">
          <span className="material-symbols-outlined text-primary">health_metrics</span>
          <span className="material-symbols-outlined text-primary">notifications</span>
        </div>
      </header>

      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full p-md z-40 bg-surface-container-low border-r border-outline-variant w-64 pt-32">
        <div className="mb-xl px-xs">
          <div className="font-headline-sm text-headline-sm font-bold text-primary">Editorial Desk</div>
          <div className="font-label-sm text-label-sm text-on-surface-variant mt-xs">Verified Status: Active</div>
        </div>
        <nav className="flex flex-col gap-xs flex-grow">
          <a className="flex items-center gap-sm p-sm bg-primary-container text-on-primary-container font-bold rounded-lg translate-x-1 transition-transform" href="#">
            <span className="material-symbols-outlined">fact_check</span>
            <span className="font-label-md text-label-md">Verify</span>
          </a>
          <a className="flex items-center gap-sm p-sm text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all" href="#">
            <span className="material-symbols-outlined">history</span>
            <span className="font-label-md text-label-md">Recent</span>
          </a>
          <a className="flex items-center gap-sm p-sm text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all" href="#">
            <span className="material-symbols-outlined">menu_book</span>
            <span className="font-label-md text-label-md">Sources</span>
          </a>
          <a className="flex items-center gap-sm p-sm text-on-surface-variant hover:bg-surface-container-high rounded-lg transition-all" href="#">
            <span className="material-symbols-outlined">settings</span>
            <span className="font-label-md text-label-md">Settings</span>
          </a>
        </nav>
        <button className="mt-auto bg-on-secondary-fixed text-on-primary py-sm px-md rounded-lg font-label-md text-label-md transition-all active:scale-95">
          New Analysis
        </button>
      </aside>

      <main className="lg:ml-64 pt-24 px-margin-mobile md:px-margin-desktop pb-xl max-w-max-width mx-auto">
        <header className="mb-lg flex flex-col md:flex-row md:items-end justify-between gap-md border-b border-outline-variant pb-md">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-background">SATYATATHYA</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant italic font-serif">TikTok News Authenticity Checker</p>
          </div>
          <div className="flex items-center mb-1">
            <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse"></span>
          </div>
        </header>

        <section className="mb-xl">
          <form onSubmit={handleSubmit}>
            <div className="relative bg-surface-container-lowest rounded-lg custom-dashed p-md md:p-xl flex flex-col items-center text-center cursor-pointer hover:bg-surface-bright transition-colors group">
              <div className="w-16 h-16 bg-surface-container-low rounded-full flex items-center justify-center mb-sm group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-primary text-4xl">upload_file</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm mb-xs">Submit Evidence</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Paste a TikTok video link to verify its authenticity. We analyze visual and audio for fact-checking.</p>
              <div className="mt-md flex gap-sm">
                <input
                  className="bg-transparent border-b border-outline focus:border-primary outline-none px-xs py-1 font-body-md w-64"
                  placeholder="Paste URL here..."
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary text-on-primary px-md py-sm rounded-lg font-label-md disabled:opacity-60"
                >
                  {loading ? 'Scanning...' : 'Scan'}
                </button>
              </div>
            </div>
          </form>
        </section>

        {error && (
          <div className="mb-lg p-md bg-error/10 border border-error text-error rounded-lg font-body-md">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Statistics Panel */}
        <section className="mb-xl">
          <h2 className="font-headline-sm text-headline-sm mb-md">System Overview</h2>
          <StatsPanel />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <section className="lg:col-span-7 space-y-gutter">
            <div className="flex items-center justify-between mb-sm">
              <h3 className="font-headline-sm text-headline-sm">
                {result ? 'Latest Analysis' : 'Recent Editorial Checks'}
              </h3>
              <button className="text-primary font-label-md flex items-center gap-xs">
                View Archive <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-gutter">
              {result ? (
                <div className="bg-white p-md newspaper-shadow border border-outline-variant flex flex-col gap-sm">
                  <div className="flex justify-between items-start">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Just now • Analysis</span>
                    {result && (
                      <span
                        className={`px-xs py-0.5 rounded font-label-sm text-label-sm uppercase ${
                          (result.verification?.neutrosophic?.T ?? result.truth_score ?? 0.5) > 0.6
                            ? 'bg-green-500/10 text-green-700'
                            : (result.verification?.neutrosophic?.T ?? result.truth_score ?? 0.5) > 0.3
                            ? 'bg-orange-500/10 text-orange-700'
                            : 'bg-error/10 text-error'
                        }`}
                      >
                        {(result.verification?.neutrosophic?.T ?? result.truth_score ?? 0.5) > 0.6
                          ? 'Verified'
                          : (result.verification?.neutrosophic?.T ?? result.truth_score ?? 0.5) > 0.3
                          ? 'Misleading'
                          : 'False'}
                      </span>
                    )}
                  </div>
                  <div className="w-full h-32 bg-surface-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-4xl text-outline-variant">article</span>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm leading-tight">Analysis Complete</h4>
                  <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">
                    {toString(result.core_news_claim || result.spoken_claim || 'Analysis results available.')}
                  </p>
                </div>
              ) : loading ? (
                <div className="bg-white p-md newspaper-shadow border border-outline-variant flex flex-col items-center justify-center text-center py-xl gap-sm">
                  <div className="animate-spin">
                    <span className="material-symbols-outlined text-4xl text-primary">hourglass_bottom</span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">Analyzing video...</p>
                </div>
              ) : (
                <div className="bg-white p-md newspaper-shadow border border-outline-variant flex flex-col items-center justify-center text-center py-xl gap-sm">
                  <span className="material-symbols-outlined text-4xl text-outline-variant">search</span>
                  <p className="font-body-md text-body-md text-on-surface-variant">Submit a TikTok URL above to start verification.</p>
                </div>
              )}
            </div>
          </section>

          <AnalysisResults data={result || {}} loading={loading} analysisId={analysisId} />
        </div>
      </main>

      <button className="md:hidden fixed bottom-8 right-8 w-14 h-14 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center z-50">
        <span className="material-symbols-outlined">add</span>
      </button>
    </>
  );
}
