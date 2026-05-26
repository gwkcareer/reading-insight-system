"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BookCard } from "@/components/book/book-card";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen } from "lucide-react";
import { READ_STATUS_LABEL } from "@/lib/utils";
import type { UserBookWithBook } from "@/types";

const STATUS_FILTERS = [
  { value: "", label: "전체" },
  { value: "READING", label: "읽는 중" },
  { value: "WANT_TO_READ", label: "읽을 예정" },
  { value: "FINISHED", label: "완독" },
  { value: "STOPPED", label: "중단" },
  { value: "RE_READ", label: "재독 예정" },
] as const;

export default function LibraryPage() {
  const [books, setBooks] = useState<UserBookWithBook[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = filter ? `/api/records?status=${filter}` : "/api/records";
    setLoading(true);
    fetch(url)
      .then((r) => r.json())
      .then((data) => setBooks(data))
      .finally(() => setLoading(false));
  }, [filter]);

  const stats = {
    total: books.length,
    finished: books.filter((b) => b.status === "FINISHED").length,
    reading: books.filter((b) => b.status === "READING").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">내 서재</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            총 {stats.total}권 · 완독 {stats.finished}권 · 읽는 중 {stats.reading}권
          </p>
        </div>
        <Link href="/search">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            책 추가
          </Button>
        </Link>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {STATUS_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              filter === value
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Book List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-3 p-4 bg-white rounded-xl border border-slate-100 animate-pulse">
              <div className="w-14 h-20 bg-slate-200 rounded" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-5 bg-slate-200 rounded w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookOpen className="h-16 w-16 text-slate-200 mb-4" />
          <h3 className="text-lg font-medium text-slate-700">
            {filter ? "해당 상태의 책이 없어요" : "아직 등록된 책이 없어요"}
          </h3>
          <p className="text-sm text-slate-400 mt-1 mb-6">
            {filter ? "다른 상태의 책을 확인하거나 새 책을 추가해보세요." : "첫 번째 책을 추가해보세요!"}
          </p>
          <Link href="/search">
            <Button>
              <Plus className="h-4 w-4" />
              책 추가하기
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {books.map((book) => (
            <BookCard key={book.id} userBook={book} />
          ))}
        </div>
      )}
    </div>
  );
}
