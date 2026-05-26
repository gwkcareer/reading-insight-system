import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "독서 인사이트 | Reading Insight System",
  description: "책 기록을 넘어, 나를 이해하는 독서 인사이트 서비스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
