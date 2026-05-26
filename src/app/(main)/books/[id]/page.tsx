"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReadingRecordForm } from "@/components/record/reading-record-form";
import { HighlightForm } from "@/components/highlight/highlight-form";
import { ArrowLeft, RefreshCw, BookMarked, Trash2, Quote } from "lucide-react";
import { formatDate, READ_STATUS_LABEL, READ_STATUS_COLOR } from "@/lib/utils";
import type { UserBookWithBook, Highlight } from "@/types";

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [userBook, setUserBook] = useState<UserBookWithBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [showHighlightForm, setShowHighlightForm] = useState(false);
  const [tab, setTab] = useState<"record" | "summary" | "highlights">("record");

  useEffect(() => {
    fetch(`/api/records/${id}`)
      .then((r) => r.json())
      .then(setUserBook)
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSaveRecord(data: Record<string, unknown>) {
    const res = await fetch(`/api/records/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const updated = await res.json();
    setUserBook(updated);
  }

  async function handleAddHighlight(data: { sentence: string; memo?: string; page?: number }) {
    const res = await fetch("/api/highlights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userBookId: id, ...data }),
    });
    const highlight = await res.json();
    setUserBook((prev) =>
      prev ? { ...prev, highlights: [highlight, ...prev.highlights] } : prev
    );
    setShowHighlightForm(false);
  }

  async function handleDeleteHighlight(highlightId: string) {
    await fetch(`/api/highlights/${highlightId}`, { method: "DELETE" });
    setUserBook((prev) =>
      prev ? { ...prev, highlights: prev.highlights.filter((h) => h.id !== highlightId) } : prev
    );
  }

  async function handleRegenerateSummary() {
    if (!userBook) return;
    setRegenerating(true);
    const res = await fetch(`/api/books/${userBook.bookId}/summary`, { method: "POST" });
    const summary = await res.json();
    setUserBook((prev) =>
      prev ? { ...prev, book: { ...prev.book, aiSummary: summary } } : prev
    );
    setRegenerating(false);
  }

  async function handleDelete() {
    if (!confirm("이 책을 서재에서 삭제하시겠습니까?")) return;
    await fetch(`/api/records/${id}`, { method: "DELETE" });
    router.push("/library");
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="flex gap-4">
          <div className="w-24 h-36 bg-slate-200 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="h-6 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!userBook) return <div>책을 찾을 수 없습니다.</div>;

  const { book } = userBook;

  return (
    <div className="space-y-5">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        돌아가기
      </button>

      {/* Book Header */}
      <div className="flex gap-4">
        <div className="relative flex-shrink-0 w-20 h-28 md:w-24 md:h-36 rounded-xl overflow-hidden bg-slate-100 shadow-sm">
          {book.coverUrl ? (
            <Image src={book.coverUrl} alt={book.title} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs text-center px-2">
              표지 없음
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-slate-900 leading-snug">{book.title}</h1>
          <p className="text-sm text-slate-600 mt-1">{book.author}</p>
          {book.publisher && <p className="text-xs text-slate-400 mt-0.5">{book.publisher}</p>}
          {book.category && (
            <Badge variant="secondary" className="mt-2">
              {book.category}
            </Badge>
          )}
          <div className="flex items-center gap-2 mt-3">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${READ_STATUS_COLOR[userBook.status]}`}>
              {READ_STATUS_LABEL[userBook.status]}
            </span>
            {userBook.rating && (
              <span className="text-sm text-yellow-500">
                {"★".repeat(Math.floor(userBook.rating))}
                {userBook.rating % 1 >= 0.5 ? "½" : ""}
                <span className="text-slate-400 ml-1 text-xs">{userBook.rating}</span>
              </span>
            )}
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="self-start p-2 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        {(["record", "summary", "highlights"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t === "record" ? "독서 기록" : t === "summary" ? "AI 요약" : `인상 문장 ${userBook.highlights.length > 0 ? `(${userBook.highlights.length})` : ""}`}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "record" && (
        <ReadingRecordForm userBook={userBook} onSave={handleSaveRecord as any} />
      )}

      {tab === "summary" && (
        <div className="space-y-4">
          {book.aiSummary ? (
            <div className="p-5 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-sm text-slate-700 leading-relaxed">{book.aiSummary.content}</p>
            </div>
          ) : (
            <div className="p-5 bg-slate-50 rounded-xl text-center">
              <p className="text-sm text-slate-500">AI 요약을 생성하는 중이에요...</p>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRegenerateSummary}
            disabled={regenerating}
            className="w-full"
          >
            <RefreshCw className={`h-4 w-4 ${regenerating ? "animate-spin" : ""}`} />
            {regenerating ? "생성 중..." : "요약 재생성"}
          </Button>
        </div>
      )}

      {tab === "highlights" && (
        <div className="space-y-4">
          {!showHighlightForm ? (
            <Button
              variant="outline"
              onClick={() => setShowHighlightForm(true)}
              className="w-full border-dashed border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <BookMarked className="h-4 w-4" />
              인상 깊은 문장 추가
            </Button>
          ) : (
            <HighlightForm
              userBookId={id}
              onSave={handleAddHighlight}
              onCancel={() => setShowHighlightForm(false)}
            />
          )}

          {userBook.highlights.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">
              아직 저장된 문장이 없어요.
            </div>
          ) : (
            <div className="space-y-3">
              {userBook.highlights.map((h) => (
                <div key={h.id} className="p-4 bg-amber-50 rounded-xl border border-amber-100 group relative">
                  <Quote className="h-4 w-4 text-amber-400 mb-2" />
                  <p className="text-sm text-slate-800 leading-relaxed">{h.sentence}</p>
                  {h.memo && (
                    <p className="text-xs text-slate-500 mt-2 italic border-l-2 border-amber-300 pl-2">
                      {h.memo}
                    </p>
                  )}
                  {h.page && (
                    <span className="text-xs text-slate-400 mt-1 block">p. {h.page}</span>
                  )}
                  <button
                    onClick={() => handleDeleteHighlight(h.id)}
                    className="absolute top-3 right-3 p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
