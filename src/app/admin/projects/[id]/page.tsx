import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/ProjectForm";
import { getProjectById } from "@/lib/data";

export const dynamic = "force-dynamic";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({
  params,
}: EditProjectPageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          프로젝트 수정
        </h1>
        <p className="mt-1 text-base text-gray-600">
          {project.title} 프로젝트 정보를 수정합니다.
        </p>
      </div>

      <ProjectForm mode="edit" initialProject={project} />
    </div>
  );
}
