"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Plus, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AdminHeaderProps {
  userEmail: string;
}

export function AdminHeader({ userEmail }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-1 text-lg font-bold tracking-tight"
            >
              <span className="text-[#4F46E5]">Folio</span>
              <span className="text-gray-900">Admin</span>
            </Link>
            <span className="hidden rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-medium text-[#4F46E5] sm:inline-block">
              {userEmail}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              사이트 보기
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>

        {/* 모바일/데스크톱 공통 탭 네비게이션 */}
        <nav
          aria-label="관리자 메뉴"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-3"
        >
          <Link
            href="/admin"
            className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors ${
              pathname === "/admin"
                ? "bg-[#4F46E5] text-white"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            프로젝트 관리
          </Link>
          <Link
            href="/admin/projects/new"
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
              pathname === "/admin/projects/new"
                ? "bg-[#4F46E5] text-white"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>새 프로젝트</span>
          </Link>
          <Link
            href="/admin/profile"
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
              pathname === "/admin/profile"
                ? "bg-[#4F46E5] text-white"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>프로필 수정</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
