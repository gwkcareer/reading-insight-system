import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET /api/records — 사용자 독서 목록 조회
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = req.nextUrl.searchParams.get("status");
  const where = {
    userId: session.user.id,
    ...(status ? { status: status as any } : {}),
  };

  const userBooks = await prisma.userBook.findMany({
    where,
    include: {
      book: { include: { aiSummary: true } },
      highlights: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(userBooks);
}
