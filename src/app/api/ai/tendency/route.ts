import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTendencyAnalysis } from "@/lib/claude";

// GET /api/ai/tendency — 최신 성향 분석 조회
export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const analysis = await prisma.tendencyAnalysis.findFirst({
    where: { userId: session.user.id },
    orderBy: { analyzedAt: "desc" },
  });

  return NextResponse.json(analysis);
}

// POST /api/ai/tendency — 성향 분석 실행 (수동/자동)
export async function POST(_req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // 완독 책 조회
  const finishedBooks = await prisma.userBook.findMany({
    where: { userId: session.user.id, status: "FINISHED" },
    include: { book: true },
  });

  if (finishedBooks.length < 3) {
    return NextResponse.json(
      { error: "완독한 책이 3권 이상이어야 분석이 가능합니다.", code: "INSUFFICIENT_DATA" },
      { status: 422 }
    );
  }

  const highlights = await prisma.highlight.findMany({
    where: { userId: session.user.id },
    select: { sentence: true },
  });

  const result = await generateTendencyAnalysis({
    finishedBooks: finishedBooks.map((ub) => ({
      title: ub.book.title,
      author: ub.book.author,
      category: ub.book.category,
      rating: ub.rating,
      review: ub.review,
    })),
    highlights,
  });

  const analysis = await prisma.tendencyAnalysis.create({
    data: {
      userId: session.user.id,
      preferredGenres: result.preferredGenres,
      ratingPatterns: result.ratingPatterns,
      topKeywords: result.topKeywords,
      readingStyle: result.readingStyle,
      profileSummary: result.profileSummary,
    },
  });

  return NextResponse.json(analysis, { status: 201 });
}
