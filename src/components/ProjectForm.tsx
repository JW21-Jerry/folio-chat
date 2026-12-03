"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import type { Project } from "@/types/portfolio";

interface ProjectFormProps {
  mode: "create" | "edit";
  initialProject?: Project;
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB

export function ProjectForm({ mode, initialProject }: ProjectFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [summary, setSummary] = useState(initialProject?.summary ?? "");
  const [period, setPeriod] = useState(initialProject?.period ?? "");
  const [role, setRole] = useState(initialProject?.role ?? "");
  const [techTagsInput, setTechTagsInput] = useState(
    initialProject?.tech_tags?.join(", ") ?? "",
  );
  const [description, setDescription] = useState(
    initialProject?.description ?? "",
  );
  const [images, setImages] = useState<string[]>(initialProject?.images ?? []);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [githubUrl, setGithubUrl] = useState(initialProject?.github_url ?? "");
  const [demoUrl, setDemoUrl] = useState(initialProject?.demo_url ?? "");
  const [isFeatured, setIsFeatured] = useState(
    initialProject?.is_featured ?? false,
  );
  const [sortOrder, setSortOrder] = useState(initialProject?.sort_order ?? 0);

  const [markdownTab, setMarkdownTab] = useState<"write" | "preview">("write");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const parsedTags = techTagsInput
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setFeedback(null);
    setIsUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        if (file.size > MAX_IMAGE_BYTES) {
          throw new Error(
            `"${file.name}" 파일이 2MB를 초과합니다. 장당 2MB 이하만 업로드할 수 있습니다.`,
          );
        }

        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        const data = (await res.json().catch(() => null)) as {
          url?: string;
          error?: string;
        } | null;

        if (!res.ok || !data?.url) {
          throw new Error(data?.error || "이미지 업로드에 실패했습니다.");
        }

        uploadedUrls.push(data.url);
      }

      setImages((prev) => [...prev, ...uploadedUrls]);
      setFeedback({
        type: "success",
        message: `${uploadedUrls.length}개의 스크린샷을 업로드했습니다.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "이미지 업로드에 실패했습니다.",
      });
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const addImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim()) {
      setFeedback({ type: "error", message: "프로젝트 제목을 입력해 주세요." });
      return;
    }

    setIsSaving(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${initialProject?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          period,
          role,
          tech_tags: parsedTags,
          description,
          images,
          github_url: githubUrl,
          demo_url: demoUrl,
          is_featured: isFeatured,
          sort_order: Number(sortOrder) || 0,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error || "프로젝트 저장에 실패했습니다.");
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "저장 중 오류가 발생했습니다.",
      });
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {feedback && (
        <div
          role="alert"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border border-red-200 bg-red-50 text-red-700"
              : "border border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* 모바일(360px) 대응 1열 폼 */}
      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div>
          <label
            htmlFor="project-title"
            className="block text-sm font-semibold text-gray-800"
          >
            제목 *
          </label>
          <input
            id="project-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: Folio Chat"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="project-summary"
            className="block text-sm font-semibold text-gray-800"
          >
            한 줄 요약 *
          </label>
          <input
            id="project-summary"
            type="text"
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="프로젝트의 핵심 가치를 한두 문장으로 적어주세요"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="project-period"
            className="block text-sm font-semibold text-gray-800"
          >
            기간
          </label>
          <input
            id="project-period"
            type="text"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="예: 2026.09 ~ 2026.10 (6주)"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="project-role"
            className="block text-sm font-semibold text-gray-800"
          >
            팀 구성 / 내 역할
          </label>
          <input
            id="project-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="예: 3인 팀 (프론트엔드 2 · 백엔드 1) / 프론트엔드 리드"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="project-tags"
            className="block text-sm font-semibold text-gray-800"
          >
            기술 태그 (쉼표로 구분)
          </label>
          <input
            id="project-tags"
            type="text"
            value={techTagsInput}
            onChange={(e) => setTechTagsInput(e.target.value)}
            placeholder="Next.js, TypeScript, Supabase, Tailwind CSS"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {parsedTags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {parsedTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#F5F3FF] px-3 py-1 text-xs font-medium text-[#4F46E5]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="project-order"
            className="block text-sm font-semibold text-gray-800"
          >
            노출 순서 (낮은 숫자가 먼저 표시)
          </label>
          <input
            id="project-order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-[#F8F7FF] px-4 py-3">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-5 w-5 rounded border-gray-300 text-[#4F46E5] focus:ring-indigo-600"
          />
          <span className="text-base font-medium text-gray-900">
            대표 프로젝트로 상단 고정
          </span>
        </label>
      </div>

      {/* 스크린샷 업로드 (장당 2MB 이하) */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-base font-bold text-gray-900">
            스크린샷 이미지 (첫 번째 이미지가 대표 썸네일)
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Supabase Storage (`project-images`)에 장당 2MB 이하로 업로드됩니다.
          </p>
        </div>

        <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-[#F5F3FF] px-4 py-3 text-base font-medium text-[#4F46E5] transition-colors hover:bg-indigo-100/70">
          <Upload className="h-5 w-5" aria-hidden="true" />
          <span>{isUploading ? "업로드 중..." : "이미지 파일 선택 (2MB 이하)"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            disabled={isUploading}
            onChange={(e) => void handleFileUpload(e)}
            className="sr-only"
          />
        </label>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="또는 이미지 URL 직접 입력 (https://...)"
            className="min-h-[44px] flex-1 rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={addImageUrl}
            className="min-h-[44px] rounded-xl border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            URL 추가
          </button>
        </div>

        {images.length > 0 && (
          <ul className="space-y-3">
            {images.map((url, idx) => (
              <li
                key={`${url}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    <Image
                      src={url}
                      alt={`업로드된 스크린샷 ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <span className="truncate text-sm text-gray-700">
                    {idx === 0 ? "[대표] " : ""}
                    {url}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  aria-label={`${idx + 1}번째 이미지 제거`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 마크다운 상세 설명 */}
      <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="project-description"
            className="text-base font-bold text-gray-900"
          >
            상세 설명 (마크다운 지원)
          </label>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setMarkdownTab("write")}
              className={`min-h-[44px] rounded-full px-4 text-sm font-medium ${
                markdownTab === "write"
                  ? "bg-[#4F46E5] text-white"
                  : "border border-gray-200 bg-white text-gray-700"
              }`}
            >
              작성
            </button>
            <button
              type="button"
              onClick={() => setMarkdownTab("preview")}
              className={`min-h-[44px] rounded-full px-4 text-sm font-medium ${
                markdownTab === "preview"
                  ? "bg-[#4F46E5] text-white"
                  : "border border-gray-200 bg-white text-gray-700"
              }`}
            >
              미리보기
            </button>
          </div>
        </div>

        {markdownTab === "write" ? (
          <textarea
            id="project-description"
            rows={10}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`## 프로젝트 배경\n...\n\n## 핵심 구현 내용\n- ...\n\n## 트러블슈팅 및 성과\n...`}
            className="w-full rounded-xl border border-gray-300 p-3.5 text-base leading-relaxed text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        ) : (
          <div className="min-h-[240px] rounded-xl border border-gray-200 bg-gray-50 p-4">
            {description.trim() ? (
              <MarkdownRenderer content={description} />
            ) : (
              <p className="text-base text-gray-500">
                미리볼 내용이 아직 없습니다.
              </p>
            )}
          </div>
        )}
      </div>

      {/* 외부 링크 */}
      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div>
          <label
            htmlFor="project-github"
            className="block text-sm font-semibold text-gray-800"
          >
            GitHub 링크
          </label>
          <input
            id="project-github"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/username/repo"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="project-demo"
            className="block text-sm font-semibold text-gray-800"
          >
            배포 링크
          </label>
          <input
            id="project-demo"
            type="url"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            placeholder="https://my-project.vercel.app"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {/* 저장 버튼 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="min-h-[48px] rounded-full border border-gray-300 bg-white px-6 text-base font-medium text-gray-800 hover:bg-gray-50"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="min-h-[48px] rounded-full bg-[#4F46E5] px-8 text-base font-semibold text-white shadow-xs transition-colors hover:bg-[#4338CA] disabled:opacity-60"
        >
          {isSaving
            ? "저장 중..."
            : mode === "create"
              ? "프로젝트 등록"
              : "변경사항 저장"}
        </button>
      </div>
    </form>
  );
}
