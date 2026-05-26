import type { Book, UserBook, Highlight, TendencyAnalysis, MonthlyReport, ReadStatus } from "@prisma/client";

export type { ReadStatus, Highlight };

export type BookWithSummary = Book & {
  aiSummary: { content: string } | null;
};

export type UserBookWithBook = UserBook & {
  book: BookWithSummary;
  highlights: Highlight[];
};

export type TendencyData = {
  preferredGenres: string[];
  ratingPatterns: Array<{ genre: string; avgRating: number }>;
  topKeywords: string[];
  readingStyle: string;
  profileSummary: string;
};

export type TendencyAnalysisWithData = Omit<TendencyAnalysis, "preferredGenres" | "ratingPatterns" | "topKeywords"> & TendencyData;

export type MonthlyReportData = {
  topBook: { bookId: string; title: string; rating: number } | null;
  topGenres: string[];
};

export type MonthlyReportWithData = Omit<MonthlyReport, "topBook" | "topGenres"> & MonthlyReportData;

// Kakao Books API
export type KakaoBook = {
  title: string;
  authors: string[];
  publisher: string;
  datetime: string;
  isbn: string;
  thumbnail: string;
  contents: string;
  translators: string[];
  url: string;
};

export type KakaoSearchResponse = {
  meta: { total_count: number; pageable_count: number; is_end: boolean };
  documents: KakaoBook[];
};

export type Recommendation = {
  title: string;
  author: string;
  reason: string;
  genre: string;
};
