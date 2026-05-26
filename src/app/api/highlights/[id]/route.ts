import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  sentence: z.string().min(1).optional(),
  memo: z.string().max(200).nullable().optional(),
  page: z.number().int().positive().nullable().optional(),
});

// PATCH /api/highlights/:id
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const highlight = await prisma.highlight.findFirst({ where: { id, userId: session.user.id } });
  if (!highlight) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.highlight.update({ where: { id }, data: parsed.data });
  return NextResponse.json(updated);
}

// DELETE /api/highlights/:id
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const highlight = await prisma.highlight.findFirst({ where: { id, userId: session.user.id } });
  if (!highlight) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.highlight.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
