import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { KakaoSearchResponse } from "@/types";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const query = req.nextUrl.searchParams.get("q");
  if (!query?.trim()) return NextResponse.json({ error: "Query required" }, { status: 400 });

  const kakaoKey = process.env.KAKAO_REST_API_KEY;
  if (!kakaoKey) return NextResponse.json({ error: "Kakao API key not configured" }, { status: 500 });

  const url = `https://dapi.kakao.com/v3/search/book?query=${encodeURIComponent(query)}&size=10`;
  const res = await fetch(url, {
    headers: { Authorization: `KakaoAK ${kakaoKey}` },
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Book search failed" }, { status: 502 });
  }

  const data: KakaoSearchResponse = await res.json();
  return NextResponse.json(data);
}
