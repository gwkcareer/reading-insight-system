"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Search, BarChart3, Calendar, Sparkles, BookMarked } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/library", icon: BookMarked, label: "서재" },
  { href: "/search", icon: Search, label: "검색" },
  { href: "/tendency", icon: BarChart3, label: "성향" },
  { href: "/reports", icon: Calendar, label: "리포트" },
  { href: "/recommendations", icon: Sparkles, label: "추천" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 min-h-screen bg-white border-r border-slate-100 px-4 py-6 fixed left-0 top-0">
        <Link href="/library" className="flex items-center gap-2 mb-8 px-2">
          <BookOpen className="h-6 w-6 text-blue-600" />
          <span className="text-lg font-bold text-slate-900">독서 인사이트</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-50">
        <div className="flex justify-around items-center h-16">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 text-xs",
                pathname.startsWith(href) ? "text-blue-600" : "text-slate-500"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
