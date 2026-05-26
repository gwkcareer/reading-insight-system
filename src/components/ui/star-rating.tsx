"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeClass = { sm: "text-base", md: "text-2xl", lg: "text-3xl" };

export function StarRating({ value, onChange, readonly = false, size = "md" }: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const display = hovered ?? value;

  return (
    <div className="flex gap-0.5" aria-label={`평점 ${value}점`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const full = display >= star;
        const half = !full && display >= star - 0.5;
        return (
          <span
            key={star}
            className={cn(
              sizeClass[size],
              readonly ? "cursor-default" : "cursor-pointer select-none",
              full || half ? "text-yellow-400" : "text-slate-200"
            )}
            onMouseMove={
              readonly
                ? undefined
                : (e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const isLeft = e.clientX - rect.left < rect.width / 2;
                    setHovered(isLeft ? star - 0.5 : star);
                  }
            }
            onMouseLeave={readonly ? undefined : () => setHovered(null)}
            onClick={
              readonly
                ? undefined
                : () => {
                    const rect = document.getElementById(`star-${star}`)?.getBoundingClientRect();
                    onChange?.(hovered ?? star);
                  }
            }
            id={`star-${star}`}
          >
            {full ? "★" : half ? "⯨" : "☆"}
          </span>
        );
      })}
    </div>
  );
}
