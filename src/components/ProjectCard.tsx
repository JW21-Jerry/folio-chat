import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/types/portfolio";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const thumbnail =
    project.images?.[0] || "/images/projects/folio-chat-1.svg";
  const visibleTags = (project.tech_tags ?? []).slice(0, 4);

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F8F7FF]">
        <Image
          src={thumbnail}
          alt={`${project.title} 대표 이미지`}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        {project.is_featured && (
          <span className="absolute top-3 left-3 rounded-full bg-[#4F46E5] px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
            대표
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-bold tracking-tight text-gray-900 transition-colors group-hover:text-[#4F46E5]">
          {project.title}
        </h2>
        <p className="mt-2 line-clamp-2 flex-1 text-base leading-relaxed text-gray-600">
          {project.summary}
        </p>

        {visibleTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#F5F3FF] px-2.5 py-1 text-xs font-medium text-[#4F46E5]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
