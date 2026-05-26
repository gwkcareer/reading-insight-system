"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SearchResults } from "@/components/book/search-results";
import { Search, PenLine } from "lucide-react";
import type { KakaoBook } from "@/types";

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<KakaoBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({ title: "", author: "", publisher: "" });

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/books/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.documents ?? []);
    } finally {
      setLoading(false);
    }
  }, [query]);

  async function registerBook(book: KakaoBook) {
    setRegistering(true);
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: book.title,
          author: book.authors.join(", "),
          publisher: book.publisher,
          publishedAt: book.datetime,
          isbn: book.isbn.split(" ")[0],
          coverUrl: book.thumbnail,
          isManual: false,
        }),
      });
      const data = await res.json();
      router.push(`/books/${data.userBook.id}`);
    } finally {
      setRegistering(false);
    }
  }

  async function registerManual() {
    if (!manual.title.trim() || !manual.author.trim()) return;
    setRegistering(true);
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...manual, isManual: true }),
      });
      const data = await res.json();
      router.push(`/books/${data.userBook.id}`);
    } finally {
      setRegistering(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">책 검색</h1>
        <p className="text-sm text-slate-500 mt-0.5">제목 또는 저자명으로 검색하세요</p>
      </div>

      {/* 검색창 */}
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="책 제목 또는 저자명..."
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="flex-1"
        />
        <Button onClick={handleSearch} disabled={!query.trim() || loading}>
          <Search className="h-4 w-4" />
          검색
        </Button>
      </div>

      {/* 검색 결과 */}
      {searched && (
        <SearchResults
          results={results}
          onSelect={registerBook}
          loading={loading || registering}
        />
      )}

      {/* 수동 등록 */}
      {!showManual ? (
        <button
          onClick={() => setShowManual(true)}
          className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-blue-300 hover:text-blue-600 transition-colors"
        >
          <PenLine className="h-4 w-4" />
          원하는 책이 없으신가요? 직접 등록하기
        </button>
      ) : (
        <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-3">
          <h3 className="font-medium text-slate-800 flex items-center gap-2">
            <PenLine className="h-4 w-4 text-slate-500" />
            직접 등록
          </h3>
          <Input
            placeholder="책 제목 *"
            value={manual.title}
            onChange={(e) => setManual((m) => ({ ...m, title: e.target.value }))}
          />
          <Input
            placeholder="저자명 *"
            value={manual.author}
            onChange={(e) => setManual((m) => ({ ...m, author: e.target.value }))}
          />
          <Input
            placeholder="출판사 (선택)"
            value={manual.publisher}
            onChange={(e) => setManual((m) => ({ ...m, publisher: e.target.value }))}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => setShowManual(false)}>
              취소
            </Button>
            <Button
              size="sm"
              onClick={registerManual}
              disabled={!manual.title.trim() || !manual.author.trim() || registering}
            >
              {registering ? "등록 중..." : "등록"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
