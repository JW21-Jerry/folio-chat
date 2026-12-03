import { BarChart3, Eye, MessageSquare } from "lucide-react";
import type { DailyStat } from "@/types/portfolio";

interface AdminStatsPanelProps {
  stats: DailyStat[];
}

export function AdminStatsPanel({ stats }: AdminStatsPanelProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayStat = stats.find((s) => s.stat_date === todayStr);
  const totalVisits = stats.reduce((acc, s) => acc + s.visit_count, 0);
  const totalChats = stats.reduce((acc, s) => acc + s.chat_count, 0);

  return (
    <section
      aria-labelledby="stats-heading"
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[#4F46E5]" aria-hidden="true" />
          <h2 id="stats-heading" className="text-lg font-bold text-gray-900">
            일별 방문자 · 챗봇 통계
          </h2>
        </div>
        <p className="text-xs font-medium text-gray-600">
          질문 내용은 저장하지 않고 횟수만 집계합니다
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-[#F8F7FF] p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
            <Eye className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
            <span>오늘 방문</span>
          </div>
          <p className="mt-1.5 text-2xl font-bold text-gray-900">
            {todayStat?.visit_count ?? 0}
          </p>
        </div>

        <div className="rounded-xl bg-[#F8F7FF] p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
            <MessageSquare className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
            <span>오늘 챗봇 질문</span>
          </div>
          <p className="mt-1.5 text-2xl font-bold text-gray-900">
            {todayStat?.chat_count ?? 0}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs font-medium text-gray-600">최근 14일 방문</p>
          <p className="mt-1.5 text-2xl font-bold text-gray-900">
            {totalVisits}
          </p>
        </div>

        <div className="rounded-xl bg-gray-50 p-4">
          <p className="text-xs font-medium text-gray-600">최근 14일 질문</p>
          <p className="mt-1.5 text-2xl font-bold text-gray-900">
            {totalChats}
          </p>
        </div>
      </div>

      {stats.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-600">
                <th className="py-2.5 pr-4 font-semibold">날짜</th>
                <th className="py-2.5 px-4 font-semibold">방문자 수</th>
                <th className="py-2.5 pl-4 font-semibold">챗봇 질문 수</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.slice(0, 7).map((row) => (
                <tr key={row.stat_date} className="text-gray-800">
                  <td className="py-2.5 pr-4 font-medium">{row.stat_date}</td>
                  <td className="py-2.5 px-4">{row.visit_count}회</td>
                  <td className="py-2.5 pl-4">{row.chat_count}회</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-gray-600">
          아직 기록된 일별 통계 데이터가 없습니다.
        </p>
      )}
    </section>
  );
}
