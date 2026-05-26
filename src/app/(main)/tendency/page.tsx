"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, RefreshCw, Sparkles, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

type TendencyResult = {
  id: string;
  preferredGenres: string[];
  ratingPatterns: { genre: string; avgRating: number }[];
  topKeywords: string[];
  readingStyle: string;
  profileSummary: string;
  analyzedAt: string;
};

export default function TendencyPage() {
  const [tendency, setTendency] = useState<TendencyResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ai/tendency")
      .then((r) => r.json())
      .then(setTendency)
      .finally(() => setLoading(false));
  }, []);

  async function runAnalysis() {
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/tendency", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
      } else {
        setTendency(data);
      }
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/2" />
        <div className="h-40 bg-slate-200 rounded-xl" />
        <div className="h-32 bg-slate-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">독서 성향 분석</h1>
          {tendency && (
            <p className="text-xs text-slate-400 mt-0.5">
              마지막 분석: {formatDate(tendency.analyzedAt)}
            </p>
          )}
        </div>
        <Button onClick={runAnalysis} disabled={analyzing} size="sm" variant="outline">
          <RefreshCw className={`h-4 w-4 ${analyzing ? "animate-spin" : ""}`} />
          {analyzing ? "분석 중..." : tendency ? "재분석" : "분석 시작"}
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          {error}
        </div>
      )}

      {!tendency && !error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BarChart3 className="h-16 w-16 text-slate-200 mb-4" />
          <h3 className="text-lg font-medium text-slate-700">아직 분석 결과가 없어요</h3>
          <p className="text-sm text-slate-400 mt-1 mb-6">
            완독한 책이 3권 이상이면 분석을 시작할 수 있어요.
          </p>
          <Button onClick={runAnalysis} disabled={analyzing}>
            <Sparkles className="h-4 w-4" />
            {analyzing ? "분석 중..." : "분석 시작하기"}
          </Button>
        </div>
      ) : tendency ? (
        <div className="space-y-4">
          {/* 프로파일 요약 */}
          <div className="p-5 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl text-white">
            <div className="flex items-center gap-2 mb-3 opacity-80">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm">나의 독서 프로파일</span>
            </div>
            <p className="text-lg font-semibold leading-snug">{tendency.profileSummary}</p>
          </div>

          {/* 선호 장르 */}
          <div className="p-5 bg-white rounded-xl border border-slate-100">
            <h2 className="font-semibold text-slate-800 mb-3">선호 장르</h2>
            <div className="flex flex-wrap gap-2">
              {tendency.preferredGenres.map((genre) => (
                <Badge key={genre} variant="default">{genre}</Badge>
              ))}
            </div>
          </div>

          {/* 평점 패턴 */}
          {tendency.ratingPatterns.length > 0 && (
            <div className="p-5 bg-white rounded-xl border border-slate-100">
              <h2 className="font-semibold text-slate-800 mb-4">장르별 평균 평점</h2>
              <div className="space-y-3">
                {tendency.ratingPatterns.map((p) => (
                  <div key={p.genre} className="flex items-center gap-3">
                    <span className="text-sm text-slate-600 w-24 flex-shrink-0">{p.genre}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full transition-all"
                        style={{ width: `${(p.avgRating / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-slate-700 w-8 text-right">
                      {p.avgRating.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 관심 키워드 */}
          <div className="p-5 bg-white rounded-xl border border-slate-100">
            <h2 className="font-semibold text-slate-800 mb-3">관심 키워드</h2>
            <div className="flex flex-wrap gap-2">
              {tendency.topKeywords.map((kw, i) => (
                <span
                  key={kw}
                  className={`px-3 py-1 rounded-full text-sm ${
                    i === 0
                      ? "bg-blue-600 text-white text-base font-medium"
                      : i === 1
                      ? "bg-blue-100 text-blue-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          {/* 독서 스타일 */}
          <div className="p-5 bg-white rounded-xl border border-slate-100">
            <h2 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-slate-500" />
              독서 스타일
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{tendency.readingStyle}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
