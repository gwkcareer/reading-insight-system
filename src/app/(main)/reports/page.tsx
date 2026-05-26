"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, RefreshCw, Star, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

type Report = {
  id: string;
  year: number;
  month: number;
  finishedCount: number;
  averageRating: number | null;
  topBook: { bookId: string; title: string; rating: number } | null;
  topGenres: string[];
  aiComment: string | null;
  createdAt: string;
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then((data) => {
        setReports(data);
        if (data.length > 0) setSelectedReport(data[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  async function generateReport() {
    setGenerating(true);
    const now = new Date();
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ year: now.getFullYear(), month: now.getMonth() + 1 }),
    });
    const report = await res.json();
    setReports((prev) => {
      const filtered = prev.filter((r) => !(r.year === report.year && r.month === report.month));
      return [report, ...filtered];
    });
    setSelectedReport(report);
    setGenerating(false);
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/2" />
        <div className="h-48 bg-slate-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">월간 독서 리포트</h1>
        <Button onClick={generateReport} disabled={generating} size="sm" variant="outline">
          <RefreshCw className={`h-4 w-4 ${generating ? "animate-spin" : ""}`} />
          {generating ? "생성 중..." : "이번 달 리포트"}
        </Button>
      </div>

      {reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Calendar className="h-16 w-16 text-slate-200 mb-4" />
          <h3 className="text-lg font-medium text-slate-700">아직 리포트가 없어요</h3>
          <p className="text-sm text-slate-400 mt-1 mb-6">이번 달 독서 기록으로 리포트를 생성해보세요.</p>
          <Button onClick={generateReport} disabled={generating}>
            <Calendar className="h-4 w-4" />
            {generating ? "생성 중..." : "리포트 생성"}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 월 선택 */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {reports.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedReport(r)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  selectedReport?.id === r.id
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                }`}
              >
                {r.year}.{String(r.month).padStart(2, "0")}
              </button>
            ))}
          </div>

          {/* 리포트 상세 */}
          {selectedReport && (
            <div className="space-y-4">
              {selectedReport.finishedCount === 0 ? (
                <div className="p-8 bg-white rounded-xl border border-slate-100 text-center text-slate-500 text-sm">
                  이번 달 독서 기록이 없어요.
                </div>
              ) : (
                <>
                  {/* 통계 카드 */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 bg-blue-50 rounded-xl text-center">
                      <p className="text-2xl font-bold text-blue-600">{selectedReport.finishedCount}</p>
                      <p className="text-xs text-slate-500 mt-0.5">완독 권 수</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-xl text-center">
                      <p className="text-2xl font-bold text-yellow-600">
                        {selectedReport.averageRating?.toFixed(1) ?? "-"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">평균 평점</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {selectedReport.topGenres[0] ?? "-"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">주요 장르</p>
                    </div>
                  </div>

                  {/* 이달의 책 */}
                  {selectedReport.topBook && (
                    <div className="p-4 bg-white rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-400" />
                        <span className="text-sm font-medium text-slate-700">이달 최고의 책</span>
                      </div>
                      <p className="font-semibold text-slate-900">{selectedReport.topBook.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">평점 {selectedReport.topBook.rating}/5</p>
                    </div>
                  )}

                  {/* 장르 분포 */}
                  {selectedReport.topGenres.length > 0 && (
                    <div className="p-4 bg-white rounded-xl border border-slate-100">
                      <h3 className="text-sm font-medium text-slate-700 mb-2">주요 장르</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedReport.topGenres.map((g) => (
                          <span key={g} className="px-2.5 py-1 bg-slate-100 rounded-full text-xs text-slate-600">
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* AI 코멘트 */}
                  {selectedReport.aiComment && (
                    <div className="p-5 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl">
                      <div className="flex items-center gap-2 mb-3 text-slate-400">
                        <BookOpen className="h-4 w-4" />
                        <span className="text-xs">AI 독서 코멘트</span>
                      </div>
                      <p className="text-sm text-white leading-relaxed">{selectedReport.aiComment}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
