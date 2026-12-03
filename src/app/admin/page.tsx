import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminProjectList } from "@/components/AdminProjectList";
import { AdminStatsPanel } from "@/components/AdminStatsPanel";
import { getDailyStats, getProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [projects, stats] = await Promise.all([
    getProjects(),
    getDailyStats(14),
  ]);

  return (
    <div className="space-y-8">
      <AdminStatsPanel stats={stats} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            프로젝트 관리
          </h1>
          <p className="mt-1 text-base text-gray-600">
            저장한 변경사항은 메인 화면과 AI 챗봇 답변에 즉시 반영됩니다.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#4F46E5] px-5 text-base font-semibold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>새 프로젝트 추가</span>
        </Link>
      </div>

      <AdminProjectList initialProjects={projects} />
    </div>
  );
}
