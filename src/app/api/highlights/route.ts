import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  userBookId: z.string(),
  sentence: z.string().min(1),
  memo: z.string().max(200).optional(),
  page: z.number().int().positive().optional(),
});

// GET /api/highlights — 모든 하이라이트 조회
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userBookId = req.nextUrl.searchParams.get("userBookId");
  const highlights = await prisma.highlight.findMany({
    where: {
      userId: session.user.id,
      ...(userBookId ? { userBookId } : {}),
    },
    include: { userBook: { include: { book: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(highlights);
}

// POST /api/highlights — 하이라이트 생성
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  // userBook이 본인 소유인지 확인
  const userBook = await prisma.userBook.findFirst({
    where: { id: parsed.data.userBookId, userId: session.user.id },
  });
  if (!userBook) return NextResponse.json({ error: "UserBook not found" }, { status: 404 });

  const highlight = await prisma.highlight.create({
    data: {
      userId: session.user.id,
      userBookId: parsed.data.userBookId,
      sentence: parsed.data.sentence,
      memo: parsed.data.memo,
      page: parsed.data.page,
    },
  });

  return NextResponse.json(highlight, { status: 201 });
}
