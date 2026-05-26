import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateBookSummary } from "@/lib/claude";
import { z } from "zod";

const registerSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  publisher: z.string().optional(),
  publishedAt: z.string().optional(),
  isbn: z.string().optional(),
  coverUrl: z.string().optional(),
  category: z.string().optional(),
  isManual: z.boolean().default(false),
});

// POST /api/books — 책 등록 (자동/수동)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;

  // ISBN 중복 체크
  if (data.isbn) {
    const existing = await prisma.book.findUnique({ where: { isbn: data.isbn } });
    if (existing) {
      // 이미 등록된 책 — UserBook에만 연결
      const userBook = await prisma.userBook.upsert({
        where: { userId_bookId: { userId: session.user.id, bookId: existing.id } },
        update: {},
        create: { userId: session.user.id, bookId: existing.id },
        include: { book: { include: { aiSummary: true } } },
      });
      return NextResponse.json({ userBook, alreadyExists: true });
    }
  }

  // 신규 책 등록
  const book = await prisma.book.create({
    data: {
      title: data.title,
      author: data.author,
      publisher: data.publisher,
      publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
      isbn: data.isbn,
      coverUrl: data.coverUrl,
      category: data.category,
      isManual: data.isManual,
    },
  });

  // UserBook 연결
  const userBook = await prisma.userBook.create({
    data: { userId: session.user.id, bookId: book.id },
    include: { book: { include: { aiSummary: true } } },
  });

  // AI 요약 비동기 생성 (응답 후 처리)
  generateBookSummary({ title: book.title, author: book.author, category: book.category })
    .then((content) =>
      prisma.aiSummary.create({ data: { bookId: book.id, content } })
    )
    .catch(console.error);

  return NextResponse.json({ userBook, alreadyExists: false }, { status: 201 });
}
