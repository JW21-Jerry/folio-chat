import { notFound } from "next/navigation";
import { ExternalLink, Github } from "lucide-react";
import { ChatWidget } from "@/components/ChatWidget";
import { Header } from "@/components/Header";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { getProjectById } from "@/lib/data";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const roleParts = project.role.includes(" / ")
    ? project.role.split(" / ").map((part) => part.trim())
    : null;

  return (
    <div className="min-h-screen bg-white">
      <Header backHref="/" backLabel="목록으로" />

      <main className="mx-auto max-w-4xl px-4 py-8 pb-24 sm:px-6 sm:py-12 lg:px-8">
        {/* 프로젝트 헤더 */}
        <header>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              {project.title}
            </h1>
            {project.is_featured && (
              <span className="rounded-full bg-[#4F46E5] px-3 py-1 text-xs font-semibold text-white">
                대표 프로젝트
              </span>
            )}
          </div>

          <p className="mt-3 text-base leading-relaxed text-gray-600 sm:text-lg">
            {project.summary}
          </p>

          {project.tech_tags.length > 0 && (
            <ul
              aria-label="사용 기술 태그"
              className="mt-5 flex flex-wrap gap-2"
            >
              {project.tech_tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-[#F5F3FF] px-3.5 py-1.5 text-sm font-medium text-[#4F46E5]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}

          {/* 메타 정보 카드 */}
          <dl
            className={`mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-indigo-100/70 bg-[#F8F7FF] p-5 ${
              roleParts ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <div>
              <dt className="text-sm font-medium text-gray-600">기간</dt>
              <dd className="mt-1 text-base font-semibold text-gray-900">
                {project.period || "-"}
              </dd>
            </div>
            {roleParts ? (
              <>
                <div>
                  <dt className="text-sm font-medium text-gray-600">팀 구성</dt>
                  <dd className="mt-1 text-base font-semibold text-gray-900">
                    {roleParts[0]}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">내 역할</dt>
                  <dd className="mt-1 text-base font-semibold text-gray-900">
                    {roleParts.slice(1).join(" / ")}
                  </dd>
                </div>
              </>
            ) : (
              <div>
                <dt className="text-sm font-medium text-gray-600">
                  팀 구성 / 내 역할
                </dt>
                <dd className="mt-1 text-base font-semibold text-gray-900">
                  {project.role || "-"}
                </dd>
              </div>
            )}
          </dl>
        </header>

        {/* 스크린샷 캐러셀 */}
        <section aria-label="프로젝트 스크린샷" className="mt-8">
          <ProjectCarousel title={project.title} images={project.images} />
        </section>

        {/* 마크다운 본문 */}
        <article className="mt-10 border-t border-gray-100 pt-8">
          <MarkdownRenderer content={project.description} />
        </article>

        {/* 하단 외부 링크 버튼 */}
        {(project.github_url || project.demo_url) && (
          <footer className="mt-10 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-8">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-base font-medium text-gray-800 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>GitHub 보기</span>
              </a>
            )}
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#4F46E5] px-5 py-2.5 text-base font-medium text-white shadow-xs transition-colors hover:bg-[#4338CA] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <span>서비스 바로가기</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </footer>
        )}
      </main>

      <ChatWidget />
    </div>
  );
}
