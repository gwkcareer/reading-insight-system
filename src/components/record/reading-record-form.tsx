"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/ui/star-rating";
import { READ_STATUS_LABEL } from "@/lib/utils";
import type { UserBookWithBook } from "@/types";

const STATUS_OPTIONS = ["WANT_TO_READ", "READING", "FINISHED", "STOPPED", "RE_READ"] as const;

interface ReadingRecordFormProps {
  userBook: UserBookWithBook;
  onSave: (data: {
    status: string;
    rating?: number | null;
    review?: string | null;
    startedAt?: string | null;
    finishedAt?: string | null;
  }) => Promise<void>;
}

export function ReadingRecordForm({ userBook, onSave }: ReadingRecordFormProps) {
  const [status, setStatus] = useState(userBook.status);
  const [rating, setRating] = useState<number>(userBook.rating ?? 0);
  const [review, setReview] = useState(userBook.review ?? "");
  const [startedAt, setStartedAt] = useState(
    userBook.startedAt ? new Date(userBook.startedAt).toISOString().split("T")[0] : ""
  );
  const [finishedAt, setFinishedAt] = useState(
    userBook.finishedAt ? new Date(userBook.finishedAt).toISOString().split("T")[0] : ""
  );
  const [saving, setSaving] = useState(false);

  const isFinished = status === "FINISHED";

  async function handleSave() {
    setSaving(true);
    await onSave({
      status,
      rating: isFinished && rating > 0 ? rating : null,
      review: review.trim() || null,
      startedAt: startedAt || null,
      finishedAt: finishedAt || null,
    });
    setSaving(false);
  }

  return (
    <div className="space-y-5">
      {/* 독서 상태 */}
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-2">독서 상태</label>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                status === s
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
              }`}
            >
              {READ_STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      {/* 날짜 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">읽기 시작일</label>
          <input
            type="date"
            value={startedAt}
            onChange={(e) => setStartedAt(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">완독일</label>
          <input
            type="date"
            value={finishedAt}
            onChange={(e) => setFinishedAt(e.target.value)}
            disabled={!isFinished}
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      {/* 평점 */}
      <div>
        <label className="text-sm font-medium text-slate-700 block mb-2">
          평점
          {!isFinished && (
            <span className="ml-2 text-xs text-slate-400 font-normal">완독 후 입력 가능</span>
          )}
        </label>
        <div className={!isFinished ? "opacity-40 pointer-events-none" : ""}>
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>
      </div>

      {/* 후기 */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-slate-700">후기</label>
          <span className={`text-xs ${review.length > 280 ? "text-red-500" : "text-slate-400"}`}>
            {review.length}/300
          </span>
        </div>
        <Textarea
          value={review}
          onChange={(e) => setReview(e.target.value)}
          maxLength={300}
          placeholder="이 책에 대한 후기를 남겨보세요..."
          rows={4}
        />
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? "저장 중..." : "저장"}
      </Button>
    </div>
  );
}
