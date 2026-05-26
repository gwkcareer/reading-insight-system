"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { BookMarked } from "lucide-react";

interface HighlightFormProps {
  userBookId: string;
  onSave: (data: { sentence: string; memo?: string; page?: number }) => Promise<void>;
  onCancel?: () => void;
}

export function HighlightForm({ userBookId, onSave, onCancel }: HighlightFormProps) {
  const [sentence, setSentence] = useState("");
  const [memo, setMemo] = useState("");
  const [page, setPage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!sentence.trim()) return;
    setSaving(true);
    await onSave({
      sentence: sentence.trim(),
      memo: memo.trim() || undefined,
      page: page ? parseInt(page) : undefined,
    });
    setSentence("");
    setMemo("");
    setPage("");
    setSaving(false);
  }

  return (
    <div className="space-y-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
      <div className="flex items-center gap-2 text-amber-700">
        <BookMarked className="h-4 w-4" />
        <span className="text-sm font-medium">인상 깊은 문장 저장</span>
      </div>
      <Textarea
        value={sentence}
        onChange={(e) => setSentence(e.target.value)}
        placeholder="기억하고 싶은 문장을 입력하세요..."
        rows={3}
        className="bg-white border-amber-200 focus-visible:ring-amber-400"
      />
      <div className="flex gap-2">
        <Textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          maxLength={200}
          placeholder="메모 (선택사항)"
          rows={2}
          className="bg-white border-amber-200 focus-visible:ring-amber-400 flex-1"
        />
        <Input
          type="number"
          value={page}
          onChange={(e) => setPage(e.target.value)}
          placeholder="페이지"
          min={1}
          className="w-20 self-start bg-white border-amber-200 focus-visible:ring-amber-400"
        />
      </div>
      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            취소
          </Button>
        )}
        <Button
          size="sm"
          onClick={handleSave}
          disabled={!sentence.trim() || saving}
          className="bg-amber-500 hover:bg-amber-600 text-white"
        >
          {saving ? "저장 중..." : "저장"}
        </Button>
      </div>
    </div>
  );
}
