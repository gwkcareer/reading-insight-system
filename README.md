# 📚 Reading Insight System

독서 기록 & 인사이트 시스템 — 책 기록을 넘어, 나를 이해하는 독서 인사이트 서비스

## Tech Stack

| 레이어 | 기술 |
|--------|------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + Radix UI |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM v7 |
| Auth | NextAuth v5 (Google OAuth) |
| AI | Anthropic Claude API (claude-sonnet-4-6) |
| Book API | 카카오 Books API |

## 시작하기

### 1. 환경변수 설정

```bash
cp .env.example .env
```

`.env` 파일에 아래 값을 채워넣으세요:

| 변수 | 설명 | 발급처 |
|------|------|--------|
| `DATABASE_URL` | PostgreSQL 연결 문자열 | 로컬 또는 클라우드 DB |
| `AUTH_SECRET` | NextAuth 비밀 키 | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth | Google Cloud Console |
| `ANTHROPIC_API_KEY` | Claude API 키 | console.anthropic.com |
| `KAKAO_REST_API_KEY` | 카카오 REST API 키 | developers.kakao.com |

### 2. 의존성 설치

```bash
npm install
```

### 3. DB 마이그레이션

```bash
npm run db:push   # 개발 환경 빠른 스키마 반영
# 또는
npm run db:migrate  # 마이그레이션 파일 생성 포함
```

### 4. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 접속

## 주요 기능 (PRD v1.0 기준)

| 기능 | 설명 |
|------|------|
| 책 자동 등록 | 카카오 Books API 연동, 검색 → 원클릭 등록, 수동 등록 fallback |
| AI 줄거리 요약 | Claude API 기반 스포일러 없는 3~5줄 요약 자동 생성 |
| 독서 기록 | 상태 5단계, 평점 0.5단위, 후기 300자, 날짜 관리 |
| 인상 깊은 문장 | 하이라이트 + 메모 + 페이지 번호 |
| AI 독서 성향 분석 | 완독 3권↑ 시 선호 장르·키워드·스타일 분석 |
| 월간 독서 리포트 | 자동 집계 + AI 코멘트 |
| 맞춤 도서 추천 | 독서 이력 기반 최대 5권 추천 |

## 디렉토리 구조

```
src/
├── app/
│   ├── (auth)/login/          # 로그인 페이지
│   ├── (main)/                # 인증 필요 레이아웃
│   │   ├── library/           # 내 서재
│   │   ├── search/            # 책 검색
│   │   ├── books/[id]/        # 책 상세 (기록/요약/하이라이트)
│   │   ├── tendency/          # AI 독서 성향 분석
│   │   ├── reports/           # 월간 독서 리포트
│   │   └── recommendations/   # 추천 도서
│   └── api/
│       ├── auth/              # NextAuth 핸들러
│       ├── books/             # 책 검색/등록/요약
│       ├── records/           # 독서 기록 CRUD
│       ├── highlights/        # 인상 문장 CRUD
│       ├── ai/tendency/       # 성향 분석
│       ├── reports/           # 월간 리포트
│       └── recommendations/   # 도서 추천
├── components/
│   ├── ui/                    # Button, Badge, Input, Textarea, StarRating
│   ├── layout/                # Navbar (desktop sidebar + mobile bottom nav)
│   ├── book/                  # BookCard, SearchResults
│   ├── record/                # ReadingRecordForm
│   └── highlight/             # HighlightForm
├── lib/
│   ├── auth.ts                # NextAuth v5 설정
│   ├── prisma.ts              # Prisma 싱글톤
│   ├── claude.ts              # Claude API (요약/성향/리포트/추천)
│   └── utils.ts               # 공통 유틸
└── types/                     # 타입 정의
```

## npm 스크립트

```bash
npm run dev          # 개발 서버 (http://localhost:3000)
npm run build        # 프로덕션 빌드
npm run db:generate  # Prisma Client 재생성
npm run db:migrate   # DB 마이그레이션 생성 + 적용
npm run db:push      # DB 스키마 직접 푸시 (개발용)
npm run db:studio    # Prisma Studio (DB GUI)
```

## API 엔드포인트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/books/search?q=` | 책 검색 (카카오) |
| POST | `/api/books` | 책 등록 |
| POST | `/api/books/:id/summary` | AI 요약 재생성 |
| GET | `/api/records` | 독서 목록 조회 |
| PATCH | `/api/records/:id` | 독서 기록 업데이트 |
| DELETE | `/api/records/:id` | 독서 기록 삭제 |
| GET/POST | `/api/highlights` | 인상 문장 조회/생성 |
| PATCH/DELETE | `/api/highlights/:id` | 인상 문장 수정/삭제 |
| GET/POST | `/api/ai/tendency` | 성향 분석 조회/실행 |
| GET/POST | `/api/reports` | 월간 리포트 조회/생성 |
| GET | `/api/recommendations` | 추천 도서 조회 |
