import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const MODEL = "claude-sonnet-4-6";

// ─── 책 줄거리 요약 ──────────────────────────────────────────────────────────

export async function generateBookSummary(book: {
  title: string;
  author: string;
  category?: string | null;
}): Promise<string> {
  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `다음 책의 줄거리를 3~5줄로 요약해주세요.

책 정보:
- 제목: ${book.title}
- 저자: ${book.author}
${book.category ? `- 장르: ${book.category}` : ""}

요약 규칙:
1. 결말, 핵심 반전, 스포일러는 절대 포함하지 마세요.
2. 핵심 주제와 분위기 중심으로 설명해주세요.
3. 3~5줄 (150~250자) 분량으로 작성해주세요.
4. 한국어로 작성해주세요.
5. "이 책은" 으로 시작하지 마세요.

요약만 출력하고, 다른 설명은 없이 바로 요약 내용만 작성해주세요.`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text.trim();
}

// ─── 독서 성향 분석 ──────────────────────────────────────────────────────────

export async function generateTendencyAnalysis(data: {
  finishedBooks: Array<{
    title: string;
    author: string;
    category?: string | null;
    rating?: number | null;
    review?: string | null;
  }>;
  highlights: Array<{ sentence: string }>;
}): Promise<{
  preferredGenres: string[];
  ratingPatterns: Array<{ genre: string; avgRating: number }>;
  topKeywords: string[];
  readingStyle: string;
  profileSummary: string;
}> {
  const booksText = data.finishedBooks
    .map(
      (b, i) =>
        `${i + 1}. 제목: ${b.title}, 저자: ${b.author}${b.category ? `, 장르: ${b.category}` : ""}${b.rating ? `, 평점: ${b.rating}/5` : ""}${b.review ? `, 후기: ${b.review}` : ""}`
    )
    .join("\n");

  const highlightsText = data.highlights
    .slice(0, 20)
    .map((h) => `- ${h.sentence}`)
    .join("\n");

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `다음 독서 기록을 분석해서 독서 성향을 분석해주세요.

완독한 책 목록:
${booksText}

${data.highlights.length > 0 ? `인상 깊은 문장들:\n${highlightsText}` : ""}

다음 JSON 형식으로만 응답해주세요 (마크다운 코드블록 없이 순수 JSON):
{
  "preferredGenres": ["장르1", "장르2", "장르3"],
  "ratingPatterns": [
    {"genre": "장르명", "avgRating": 4.5}
  ],
  "topKeywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"],
  "readingStyle": "독서 스타일에 대한 2-3문장 분석",
  "profileSummary": "이 독자를 한줄로 표현하는 프로파일 문장 (예: '철학적 사색을 즐기는 깊이 있는 독서가')"
}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  return JSON.parse(content.text.trim());
}

// ─── 월간 리포트 AI 코멘트 ────────────────────────────────────────────────────

export async function generateMonthlyComment(data: {
  year: number;
  month: number;
  finishedCount: number;
  averageRating: number | null;
  topBook: string | null;
  topGenres: string[];
}): Promise<string> {
  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 256,
    messages: [
      {
        role: "user",
        content: `${data.year}년 ${data.month}월 독서 활동에 대한 따뜻한 코멘트를 2-3문장으로 작성해주세요.

독서 데이터:
- 완독 권 수: ${data.finishedCount}권
${data.averageRating ? `- 평균 평점: ${data.averageRating.toFixed(1)}/5` : ""}
${data.topBook ? `- 이달 최고의 책: ${data.topBook}` : ""}
${data.topGenres.length > 0 ? `- 주로 읽은 장르: ${data.topGenres.join(", ")}` : ""}

격려적이고 따뜻한 어조로, 독서 활동을 구체적으로 언급하면서 코멘트만 출력해주세요.`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text.trim();
}

// ─── 도서 추천 ────────────────────────────────────────────────────────────────

export async function generateRecommendations(data: {
  preferredGenres: string[];
  topKeywords: string[];
  finishedBooks: Array<{ title: string; author: string }>;
}): Promise<
  Array<{
    title: string;
    author: string;
    reason: string;
    genre: string;
  }>
> {
  const alreadyRead = data.finishedBooks
    .map((b) => `${b.title} (${b.author})`)
    .join(", ");

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `독서 성향에 맞는 책 5권을 추천해주세요.

사용자 프로파일:
- 선호 장르: ${data.preferredGenres.join(", ")}
- 관심 키워드: ${data.topKeywords.join(", ")}
- 이미 읽은 책 (제외 필수): ${alreadyRead}

다음 JSON 형식으로만 응답해주세요 (마크다운 코드블록 없이 순수 JSON):
[
  {
    "title": "책 제목",
    "author": "저자명",
    "reason": "추천 이유 (1문장)",
    "genre": "장르"
  }
]

5권을 정확히 추천하고, 이미 읽은 책은 절대 포함하지 마세요.`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  return JSON.parse(content.text.trim());
}
