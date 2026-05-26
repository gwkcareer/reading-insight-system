import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["WANT_TO_READ", "READING", "FINISHED", "STOPPED", "RE_READ"]).optional(),
  rating: z.number().min(0).max(5).multipleOf(0.5).nullable().optional(),
  review: z.string().max(300).nullable().optional(),
  startedAt: z.string().nullable().optional(),
  finishedAt: z.string().nullable().optional(),
});

// GET /api/records/:id — 단일 독서 기록 조회
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const userBook = await prisma.userBook.findFirst({
    where: { id, userId: session.user.id },
    include: {
      book: { include: { aiSummary: true } },
      highlights: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!userBook) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(userBook);
}

// PATCH /api/records/:id — 독서 기록 업데이트
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;

  // 완독이 아닐 때 평점 입력 방지
  if (data.rating !== undefined && data.status && data.status !== "FINISHED") {
    return NextResponse.json({ error: "Rating is only available for FINISHED books" }, { status: 400 });
  }

  const userBook = await prisma.userBook.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!userBook) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // 현재 상태가 완독이 아닌데 평점만 업데이트 시도 방지
  if (data.rating !== undefined && userBook.status !== "FINISHED" && !data.status) {
    return NextResponse.json({ error: "Rating is only available for FINISHED books" }, { status: 400 });
  }

  const updated = await prisma.userBook.update({
    where: { id },
    data: {
      ...(data.status !== undefined && { status: data.status }),
      ...(data.rating !== undefined && { rating: data.rating }),
      ...(data.review !== undefined && { review: data.review }),
      ...(data.startedAt !== undefined && { startedAt: data.startedAt ? new Date(data.startedAt) : null }),
      ...(data.finishedAt !== undefined && { finishedAt: data.finishedAt ? new Date(data.finishedAt) : null }),
    },
    include: {
      book: { include: { aiSummary: true } },
      highlights: true,
    },
  });

  return NextResponse.json(updated);
}

// DELETE /api/records/:id — 독서 기록 삭제
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const userBook = await prisma.userBook.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!userBook) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.userBook.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
