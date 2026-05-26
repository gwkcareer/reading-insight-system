"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import type { KakaoBook } from "@/types";

interface SearchResultsProps {
  results: KakaoBook[];
  onSelect: (book: KakaoBook) => void;
  loading?: boolean;
}

export function SearchResults({ results, onSelect, loading }: SearchResultsProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 p-4 bg-white rounded-xl border border-slate-100 animate-pulse">
            <div className="w-14 h-20 bg-slate-200 rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <p className="text-center text-slate-500 py-8 text-sm">
        검색 결과가 없습니다.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {results.map((book) => (
        <div
          key={book.isbn}
          className="flex gap-3 p-4 bg-white rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-sm transition-all"
        >
          <div className="relative flex-shrink-0 w-14 h-20 rounded overflow-hidden bg-slate-100">
            {book.thumbnail ? (
              <Image src={book.thumbnail} alt={book.title} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs text-center px-1">
                표지 없음
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-slate-900 text-sm leading-snug">{book.title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{book.authors.join(", ")}</p>
            {book.publisher && (
              <p className="text-xs text-slate-400 mt-0.5">{book.publisher}</p>
            )}
            {book.contents && (
              <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{book.contents}</p>
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onSelect(book)}
            className="flex-shrink-0 self-center"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">등록</span>
          </Button>
        </div>
      ))}
    </div>
  );
}
