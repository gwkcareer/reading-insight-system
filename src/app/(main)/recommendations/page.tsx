"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Plus, RefreshCw } from "lucide-react";
import type { Recommendation } from "@/types";

export default function RecommendationsPage() {
  const router = useRouter();
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  async function loadRecs() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/recommendations");
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else setRecs(data);
    setLoading(false);
  }

  useEffect(() => { loadRecs(); }, []);

  async function addBook(rec: Recommendation) {
    setAdding(rec.title);
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: rec.title, author: rec.author, isManual: true }),
    });
    const data = await res.json();
    setAdding(null);
    router.push(`/books/${data.userBook.id}`);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-slate-200 rounded w-1/2 animate-pulse" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="p-4 bg-white rounded-xl border border-slate-100 animate-pulse space-y-2">
            <div className="h-5 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-1/2" />
            <div className="h-3 bg-slate-200 rounded w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">추천 도서</h1>
          <p className="text-sm text-slate-500 mt-0.5">독서 성향 기반 맞춤 추천</p>
        </div>
        <Button onClick={loadRecs} disabled={loading} size="sm" variant="outline">
          <RefreshCw className="h-4 w-4" />
          새로고침
        </Button>
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Sparkles className="h-16 w-16 text-slate-200 mb-4" />
          <h3 className="text-lg font-medium text-slate-700">추천을 불러올 수 없어요</h3>
          <p className="text-sm text-slate-400 mt-1">{error}</p>
        </div>
      ) : recs.length === 0 ? (
        <div className="text-center py-20 text-slate-400 text-sm">
          추천 도서가 없습니다.
        </div>
      ) : (
        <div className="space-y-3">
          {recs.map((rec, i) => (
            <div
              key={rec.title}
              className="flex gap-4 p-4 bg-white rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-sm transition-all"
            >
              <div className="flex-shrink-0 w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 text-sm">{rec.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{rec.author}</p>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{rec.reason}</p>
                <Badge variant="secondary" className="mt-2 text-xs">{rec.genre}</Badge>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addBook(rec)}
                disabled={adding === rec.title}
                className="flex-shrink-0 self-center"
              >
                {adding === rec.title ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">추가</span>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
