"use client";

import Image from "next/image";
import Link from "next/link";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { READ_STATUS_LABEL, READ_STATUS_COLOR } from "@/lib/utils";
import type { UserBookWithBook } from "@/types";

interface BookCardProps {
  userBook: UserBookWithBook;
}

export function BookCard({ userBook }: BookCardProps) {
  const { book, status, rating } = userBook;

  return (
    <Link href={`/books/${userBook.id}`}>
      <div className="group flex gap-3 p-4 bg-white rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer">
        <div className="relative flex-shrink-0 w-14 h-20 rounded overflow-hidden bg-slate-100">
          {book.coverUrl ? (
            <Image src={book.coverUrl} alt={book.title} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs text-center px-1">
              표지 없음
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-blue-700 transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{book.author}</p>
          <div className="flex items-center gap-2 mt-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${READ_STATUS_COLOR[status]}`}
            >
              {READ_STATUS_LABEL[status]}
            </span>
            {rating !== null && (
              <StarRating value={rating} readonly size="sm" />
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
