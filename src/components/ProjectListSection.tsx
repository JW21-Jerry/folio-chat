"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProjectCard } from "@/components/ProjectCard";
import type { Project } from "@/types/portfolio";

interface ProjectListSectionProps {
  projects: Project[];
  preferredTagOrder?: string[];
}

export function ProjectListSection({
  projects,
  preferredTagOrder = [],
}: ProjectListSectionProps) {
  const searchParams = useSearchParams();
  const initialTag = searchParams.get("tag") || "전체";

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    projects.forEach((p) => {
      (p.tech_tags ?? []).forEach((tag) => {
        if (tag.trim()) tagSet.add(tag.trim());
      });
    });

    const ordered: string[] = [];
    for (const pref of preferredTagOrder) {
      if (tagSet.has(pref)) {
        ordered.push(pref);
        tagSet.delete(pref);
      }
    }
    for (const rest of tagSet) {
      ordered.push(rest);
    }
    return ordered;
  }, [projects, preferredTagOrder]);

  const [selectedTag, setSelectedTag] = useState<string>(() =>
    initialTag !== "전체" && availableTags.includes(initialTag)
      ? initialTag
      : "전체",
  );

  const filteredProjects = useMemo(() => {
    if (selectedTag === "전체") return projects;
    return projects.filter((p) => (p.tech_tags ?? []).includes(selectedTag));
  }, [projects, selectedTag]);

  const handleSelectTag = (tag: string) => {
    setSelectedTag(tag);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tag === "전체") {
        url.searchParams.delete("tag");
      } else {
        url.searchParams.set("tag", tag);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  return (
    <section aria-labelledby="projects-heading" className="pt-2">
      <h2 id="projects-heading" className="sr-only">
        프로젝트 목록
      </h2>

      {/* F5: 기술 태그 필터 + 프로젝트 개수 */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="기술 태그 필터"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
        >
          <button
            type="button"
            onClick={() => handleSelectTag("전체")}
            aria-pressed={selectedTag === "전체"}
            className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
              selectedTag === "전체"
                ? "bg-[#4F46E5] text-white shadow-xs"
                : "border border-gray-200 bg-white text-gray-700 hover:border-indigo-200 hover:text-[#4F46E5]"
            }`}
          >
            전체
          </button>

          {availableTags.map((tag) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => handleSelectTag(isActive ? "전체" : tag)}
                aria-pressed={isActive}
                className={`min-h-[44px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  isActive
                    ? "bg-[#4F46E5] text-white shadow-xs"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-indigo-200 hover:text-[#4F46E5]"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <p className="shrink-0 text-right text-sm font-medium text-gray-600">
          총 {filteredProjects.length}개
        </p>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-6 py-16 text-center">
          <p className="text-base text-gray-600">
            선택한 기술 태그에 해당하는 프로젝트가 없습니다.
          </p>
          <button
            type="button"
            onClick={() => handleSelectTag("전체")}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#4F46E5] px-5 text-sm font-medium text-white hover:bg-[#4338CA]"
          >
            전체 프로젝트 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
