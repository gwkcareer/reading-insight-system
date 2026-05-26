import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRecommendations } from "@/lib/claude";

// GET /api/recommendations — 추천 도서 조회
export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const finishedCount = await prisma.userBook.count({
    where: { userId: session.user.id, status: "FINISHED" },
  });

  if (finishedCount < 3) {
    return NextResponse.json(
      { error: "완독한 책이 3권 이상이어야 추천이 가능합니다.", code: "INSUFFICIENT_DATA" },
      { status: 422 }
    );
  }

  // 최신 성향 분석 조회
  const tendency = await prisma.tendencyAnalysis.findFirst({
    where: { userId: session.user.id },
    orderBy: { analyzedAt: "desc" },
  });

  if (!tendency) {
    return NextResponse.json(
      { error: "성향 분석을 먼저 실행해주세요.", code: "NO_TENDENCY" },
      { status: 422 }
    );
  }

  // 완독 책 목록 (중복 제외용)
  const finishedBooks = await prisma.userBook.findMany({
    where: { userId: session.user.id, status: "FINISHED" },
    include: { book: { select: { title: true, author: true } } },
  });

  const recommendations = await generateRecommendations({
    preferredGenres: tendency.preferredGenres as string[],
    topKeywords: tendency.topKeywords as string[],
    finishedBooks: finishedBooks.map((ub) => ({
      title: ub.book.title,
      author: ub.book.author,
    })),
  });

  return NextResponse.json(recommendations);
}
