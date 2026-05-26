import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateMonthlyComment } from "@/lib/claude";

// GET /api/reports — 월간 리포트 목록 조회
export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const reports = await prisma.monthlyReport.findMany({
    where: { userId: session.user.id },
    orderBy: [{ year: "desc" }, { month: "desc" }],
    take: 12,
  });

  return NextResponse.json(reports);
}

// POST /api/reports — 월간 리포트 생성 (수동 또는 cron)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const now = new Date();
  const year = body.year ?? now.getFullYear();
  const month = body.month ?? now.getMonth() + 1;

  // 해당 월 완독 기록 조회
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 1);

  const finishedBooks = await prisma.userBook.findMany({
    where: {
      userId: session.user.id,
      status: "FINISHED",
      finishedAt: { gte: startDate, lt: endDate },
    },
    include: { book: true },
  });

  const finishedCount = finishedBooks.length;
  const ratedBooks = finishedBooks.filter((b) => b.rating !== null);
  const averageRating =
    ratedBooks.length > 0
      ? ratedBooks.reduce((sum, b) => sum + (b.rating ?? 0), 0) / ratedBooks.length
      : null;

  const topBook = ratedBooks.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0] ?? null;

  // 장르 집계
  const genreCount: Record<string, number> = {};
  finishedBooks.forEach((ub) => {
    if (ub.book.category) {
      genreCount[ub.book.category] = (genreCount[ub.book.category] ?? 0) + 1;
    }
  });
  const topGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([g]) => g);

  // AI 코멘트
  let aiComment: string | null = null;
  if (finishedCount > 0) {
    aiComment = await generateMonthlyComment({
      year,
      month,
      finishedCount,
      averageRating,
      topBook: topBook?.book.title ?? null,
      topGenres,
    }).catch(() => null);
  }

  const topBookJson = topBook
    ? { bookId: topBook.bookId, title: topBook.book.title, rating: topBook.rating }
    : undefined;

  const report = await prisma.monthlyReport.upsert({
    where: { userId_year_month: { userId: session.user.id, year, month } },
    update: {
      finishedCount,
      averageRating,
      topBook: topBookJson,
      topGenres,
      aiComment,
    },
    create: {
      userId: session.user.id,
      year,
      month,
      finishedCount,
      averageRating,
      topBook: topBookJson,
      topGenres,
      aiComment,
    },
  });

  return NextResponse.json(report, { status: 201 });
}
