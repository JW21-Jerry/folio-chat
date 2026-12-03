import { ProjectForm } from "@/components/ProjectForm";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          새 프로젝트 추가
        </h1>
        <p className="mt-1 text-base text-gray-600">
          등록된 프로젝트는 메인 포트폴리오와 챗봇에 바로 반영됩니다.
        </p>
      </div>

      <ProjectForm mode="create" />
    </div>
  );
}
