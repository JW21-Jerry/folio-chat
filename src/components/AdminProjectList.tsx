"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Star, Trash2 } from "lucide-react";
import type { Project } from "@/types/portfolio";

interface AdminProjectListProps {
  initialProjects: Project[];
}

export function AdminProjectList({ initialProjects }: AdminProjectListProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleFeatured = async (project: Project) => {
    setBusyId(project.id);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_featured: !project.is_featured }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "대표 프로젝트 설정 변경에 실패했습니다.");
      }
      const { project: updated } = (await res.json()) as { project: Project };
      setProjects((prev) =>
        prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => {
            if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
            return a.sort_order - b.sort_order;
          }),
      );
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "요청 처리에 실패했습니다.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const changeSortOrder = async (project: Project, delta: number) => {
    setBusyId(project.id);
    setErrorMessage(null);
    try {
      const nextOrder = Math.max(0, project.sort_order + delta);
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort_order: nextOrder }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "순서 변경에 실패했습니다.");
      }
      const { project: updated } = (await res.json()) as { project: Project };
      setProjects((prev) =>
        prev
          .map((p) => (p.id === updated.id ? updated : p))
          .sort((a, b) => {
            if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
            return a.sort_order - b.sort_order;
          }),
      );
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "순서 변경에 실패했습니다.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project: Project) => {
    const confirmed = window.confirm(
      `"${project.title}" 프로젝트를 삭제하시겠습니까? 삭제 후에는 되돌릴 수 없습니다.`,
    );
    if (!confirmed) return;

    setBusyId(project.id);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "프로젝트 삭제에 실패했습니다.");
      }
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "삭제 중 오류가 발생했습니다.",
      );
    } finally {
      setBusyId(null);
    }
  };

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
        <p className="text-base text-gray-600">등록된 프로젝트가 없습니다.</p>
        <Link
          href="/admin/projects/new"
          className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white hover:bg-[#4338CA]"
        >
          첫 프로젝트 추가하기
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {projects.map((project) => {
        const isBusy = busyId === project.id;
        return (
          <div
            key={project.id}
            className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {project.is_featured && (
                  <span className="rounded-full bg-[#4F46E5] px-2.5 py-0.5 text-xs font-semibold text-white">
                    대표
                  </span>
                )}
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                  순서 {project.sort_order}
                </span>
                <h3 className="text-lg font-bold text-gray-900">
                  {project.title}
                </h3>
              </div>
              <p className="mt-1.5 line-clamp-2 text-base text-gray-600">
                {project.summary}
              </p>
              {project.tech_tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {project.tech_tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-medium text-[#4F46E5]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void toggleFeatured(project)}
                aria-label={`${project.title} 대표 프로젝트 토글`}
                title="대표 프로젝트 지정/해제"
                className={`inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-xl border px-3 text-sm font-medium transition-colors disabled:opacity-50 ${
                  project.is_featured
                    ? "border-[#4F46E5] bg-[#F5F3FF] text-[#4F46E5]"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Star
                  className={`h-4 w-4 ${project.is_featured ? "fill-[#4F46E5]" : ""}`}
                  aria-hidden="true"
                />
                <span>대표</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void changeSortOrder(project, -1)}
                aria-label={`${project.title} 노출 순서 앞으로`}
                title="순서 올리기"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void changeSortOrder(project, 1)}
                aria-label={`${project.title} 노출 순서 뒤로`}
                title="순서 내리기"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <Link
                href={`/admin/projects/${project.id}`}
                aria-label={`${project.title} 수정`}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>수정</span>
              </Link>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleDelete(project)}
                aria-label={`${project.title} 삭제`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
