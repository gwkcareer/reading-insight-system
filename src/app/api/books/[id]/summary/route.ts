import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateBookSummary } from "@/lib/claude";

// POST /api/books/:id/summary — AI 요약 재생성
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const book = await prisma.book.findUnique({ where: { id } });
  if (!book) return NextResponse.json({ error: "Book not found" }, { status: 404 });

  const content = await generateBookSummary({
    title: book.title,
    author: book.author,
    category: book.category,
  });

  const summary = await prisma.aiSummary.upsert({
    where: { bookId: book.id },
    update: { content },
    create: { bookId: book.id, content },
  });

  return NextResponse.json(summary);
}
