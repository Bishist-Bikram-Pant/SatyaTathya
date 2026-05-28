'use client';

import { AnalysisData, Verification } from '@/lib/types';

interface AnalysisResultsProps {
  data: AnalysisData;
  loading?: boolean;
  analysisId: string;
}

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

export function AnalysisResults({ data, loading, analysisId }: AnalysisResultsProps) {
  const verification = data.verification as Verification | undefined;
  const neutrosophic = verification?.neutrosophic;
  
  // Calculate truth score (T value from neutrosophic)
  const truthScore = neutrosophic?.T ?? data.truth_score ?? 0.5;
  const scorePercent = Math.round(truthScore * 100);

  // Extract video ID from URL if it's TikTok
  const extractVideoId = (urlStr: string | unknown): string | null => {
    if (typeof urlStr !== 'string') return null;
    const match = urlStr.match(/\/video\/(\d+)/);
    return match ? match[1] : null;
  };

  // Generate TikTok thumbnail URL
  const getVideoThumbnail = (urlStr: string | unknown): string => {
    const videoId = extractVideoId(urlStr);
    if (videoId) {
      return `https://p77-sign.tiktokcdn.com/obj/tos-useast2a-p-0037/20230101000000/${videoId}~c5_720x720.jpeg?x-expires=9999999999&x-signature=dummy`;
    }
    // Fallback to a generic video thumbnail
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"%3E%3Crect fill="%23e0e0e0" width="320" height="180"/%3E%3Ctext x="160" y="90" font-size="20" text-anchor="middle" dominant-baseline="middle" fill="%23666"%3EVideo Thumbnail%3C/text%3E%3C/svg%3E';
  };

  // Determine verdict
  const getVerdict = (score: number) => {
    if (score > 0.6) return { text: 'Verified', color: 'bg-green-500/10 text-green-700' };
    if (score > 0.3) return { text: 'Misleading', color: 'bg-orange-500/10 text-orange-700' };
    return { text: 'False', color: 'bg-error/10 text-error' };
  };

  const verdict = getVerdict(truthScore);

  return (
    <div className="lg:col-span-5 bg-white border border-outline-variant newspaper-shadow p-lg sticky top-24">
      <div className="border-b border-outline-variant pb-md mb-md">
        <h3 className="font-headline-sm text-headline-sm text-primary">Analysis Result</h3>
        <p className="font-label-sm text-label-sm text-on-surface-variant uppercase mt-xs">
          ID: {analysisId}
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-xl gap-sm">
          <div className="animate-spin">
            <span className="material-symbols-outlined text-4xl text-primary">loading</span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">Analyzing video...</p>
        </div>
      ) : (
        <>
          <div className="flex border-b border-outline-variant mb-md">
            <button className="px-md py-sm font-label-md text-label-md border-b-2 border-primary text-primary">
              Analysis
            </button>
            <button className="px-md py-sm font-label-md text-label-md text-on-surface-variant">
              Sources
            </button>
          </div>

          <div className="space-y-lg">
            {/* Video Thumbnail */}
            <div className="space-y-sm">
              <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Video Preview</h4>
              <img
                src={getVideoThumbnail(data)}
                alt="Video thumbnail"
                className="w-full h-32 object-cover rounded border border-outline-variant bg-surface-container"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"%3E%3Crect fill="%23e0e0e0" width="320" height="180"/%3E%3Ctext x="160" y="90" font-size="20" text-anchor="middle" dominant-baseline="middle" fill="%23666"%3EVideo Thumbnail%3C/text%3E%3C/svg%3E';
                }}
              />
            </div>

            {/* Claims Extraction */}
            <div className="space-y-sm">
              <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Detected Claims</h4>
              <div className="p-sm bg-surface-container-low rounded border border-outline-variant/30 space-y-xs font-body-sm">
                {data.core_news_claim && (
                  <div className="flex items-start gap-xs">
                    <span className="material-symbols-outlined text-primary text-sm flex-shrink-0">
                      fact_check
                    </span>
                    <div className="flex-1">
                      <div className="font-semibold text-on-surface text-xs uppercase">Main Claim</div>
                      <div className="mt-xs">{toString(data.core_news_claim)}</div>
                    </div>
                  </div>
                )}
                {data.spoken_claim && (
                  <div className="flex items-start gap-xs">
                    <span className="material-symbols-outlined text-primary text-sm flex-shrink-0">
                      record_voice_over
                    </span>
                    <div className="flex-1">
                      <div className="font-semibold text-on-surface text-xs uppercase">Spoken</div>
                      <div className="mt-xs">{toString(data.spoken_claim)}</div>
                    </div>
                  </div>
                )}
                {data.written_claim && (
                  <div className="flex items-start gap-xs">
                    <span className="material-symbols-outlined text-primary text-sm flex-shrink-0">
                      subtitles
                    </span>
                    <div className="flex-1">
                      <div className="font-semibold text-on-surface text-xs uppercase">Text in Video</div>
                      <div className="mt-xs">{toString(data.written_claim)}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Verdict & Score */}
            <div className="pt-md border-t border-outline-variant">
              <div className="mb-md p-md bg-gradient-to-r from-surface-container-low to-surface-container rounded-lg border border-outline-variant/30">
                <div className="flex justify-between items-center mb-md">
                  <h4 className="font-headline-md text-headline-md">Verdict</h4>
                  <span className={`px-md py-sm rounded-full font-label-md text-label-md ${verdict.color}`}>
                    {verdict.text}
                  </span>
                </div>

                {/* Score Gauge */}
                <div className="space-y-sm">
                  <div className="flex justify-between text-label-sm">
                    <span className="text-on-surface-variant">Confidence Score</span>
                    <span className="font-semibold text-primary">{scorePercent}%</span>
                  </div>
                  <div className="h-3 w-full bg-surface-container-high rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-500 rounded-full"
                      style={{
                        width: `${scorePercent}%`,
                        background: scorePercent > 60 ? '#4caf50' : scorePercent > 30 ? '#ff9800' : '#f44336',
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-label-xs text-on-surface-variant">
                    <span>Fabricated</span>
                    <span>Uncertain</span>
                    <span>Authentic</span>
                  </div>
                </div>

                {/* Neutrosophic Values */}
                {neutrosophic && (
                  <div className="mt-md grid grid-cols-3 gap-sm text-center">
                    <div className="p-xs bg-white/50 rounded">
                      <div className="text-label-xs text-on-surface-variant">Truth</div>
                      <div className="font-semibold text-primary">{Math.round(neutrosophic.T * 100)}%</div>
                    </div>
                    <div className="p-xs bg-white/50 rounded">
                      <div className="text-label-xs text-on-surface-variant">Uncertain</div>
                      <div className="font-semibold text-orange-600">{Math.round(neutrosophic.I * 100)}%</div>
                    </div>
                    <div className="p-xs bg-white/50 rounded">
                      <div className="text-label-xs text-on-surface-variant">False</div>
                      <div className="font-semibold text-error">{Math.round(neutrosophic.F * 100)}%</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Key Findings - Only if meaningful */}
            {verification?.findings && toString(verification.findings).length > 20 && (
              <div className="space-y-sm">
                <h5 className="font-label-md text-label-md text-on-surface-variant uppercase flex items-center gap-xs">
                  <span className="material-symbols-outlined text-primary">info</span>
                  Key Findings
                </h5>
                <div className="p-sm bg-blue-50 rounded border border-blue-200 font-body-sm text-on-surface-variant leading-relaxed">
                  {toString(verification.findings)}
                </div>
              </div>
            )}

            {/* Evidence/References - Organized */}
            {verification?.evidence && Array.isArray(verification.evidence) && verification.evidence.length > 0 && (
              <div className="space-y-sm">
                <h5 className="font-label-md text-label-md text-on-surface-variant uppercase flex items-center gap-xs">
                  <span className="material-symbols-outlined text-primary">source</span>
                  Supporting Evidence ({verification.evidence.length})
                </h5>
                <div className="space-y-xs max-h-48 overflow-y-auto">
                  {verification.evidence.map((source, idx) => {
                    const isObject = typeof source === 'object' && source !== null;
                    const title = isObject && typeof source === 'object' && 'title' in source ? toString((source as Record<string, unknown>).title) : (isObject && typeof source === 'object' && 'url' in source ? toString((source as Record<string, unknown>).url) : toString(source));
                    const url = isObject && typeof source === 'object' && 'url' in source ? (source as Record<string, unknown>).url as string | undefined : undefined;
                    const confidence = isObject && typeof source === 'object' && 'confidence' in source ? (source as Record<string, unknown>).confidence : undefined;
                    const stance = isObject && typeof source === 'object' && 'stance' in source ? (source as Record<string, unknown>).stance : undefined;
                    
                    return (
                      <div key={idx} className="p-sm bg-surface-container-low rounded border border-outline-variant/30 hover:border-primary transition-colors">
                        <div className="flex items-start justify-between gap-sm">
                          <div className="flex-1 min-w-0">
                            {url ? (
                              <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-body-sm font-medium truncate flex items-center gap-xs group">
                                {title}
                                <span className="material-symbols-outlined text-xs opacity-0 group-hover:opacity-100">open_in_new</span>
                              </a>
                            ) : (
                              <span className="text-body-sm font-medium text-on-surface truncate">{title}</span>
                            )}
                            {stance && (
                              <div className="text-label-xs text-on-surface-variant mt-xs">
                                Stance: <span className="font-semibold capitalize">{String(stance)}</span>
                              </div>
                            )}
                          </div>
                          {confidence !== undefined && (
                            <div className="text-label-xs font-semibold text-primary whitespace-nowrap">
                              {Math.round(Number(confidence) * 100)}%
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Context - Only if meaningful */}
            {data.context && toString(data.context).length > 10 && (
              <div className="p-sm bg-surface-container-low rounded border border-outline-variant/30 font-label-sm text-on-surface-variant">
                <div className="font-semibold text-on-surface mb-xs flex items-center gap-xs">
                  <span className="material-symbols-outlined text-sm">description</span>
                  Context
                </div>
                {toString(data.context)}
              </div>
            )}

            <button className="w-full bg-primary text-on-primary py-sm font-label-md text-label-md rounded flex items-center justify-center gap-sm hover:opacity-90 transition-opacity mt-md">
              <span className="material-symbols-outlined">download</span>
              Export Report
            </button>
          </div>
        </>
      )}
    </div>
  );
}
