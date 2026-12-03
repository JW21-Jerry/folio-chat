"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types/portfolio";

interface ProfileFormProps {
  initialProfile: Profile;
}

export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [headline, setHeadline] = useState(initialProfile.headline);
  const [about, setAbout] = useState(initialProfile.about);
  const [skillsInput, setSkillsInput] = useState(
    initialProfile.skills.join(", "),
  );
  const [email, setEmail] = useState(initialProfile.email);
  const [githubUrl, setGithubUrl] = useState(initialProfile.github_url);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const parsedSkills = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSaving(true);

    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          headline,
          about,
          skills: parsedSkills,
          email,
          github_url: githubUrl,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error || "프로필 저장에 실패했습니다.");
      }

      setFeedback({
        type: "success",
        message: "프로필이 저장되었습니다. 메인 화면과 챗봇에 바로 반영됩니다.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "프로필 저장 중 오류가 발생했습니다.",
      });
    } finally {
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

      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-semibold text-gray-800"
          >
            이름 *
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="profile-headline"
            className="block text-sm font-semibold text-gray-800"
          >
            한 줄 소개 *
          </label>
          <input
            id="profile-headline"
            type="text"
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="profile-about"
            className="block text-sm font-semibold text-gray-800"
          >
            자기소개
          </label>
          <textarea
            id="profile-about"
            rows={5}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-gray-300 p-3.5 text-base leading-relaxed text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="profile-skills"
            className="block text-sm font-semibold text-gray-800"
          >
            기술 스택 (쉼표로 구분)
          </label>
          <input
            id="profile-skills"
            type="text"
            value={skillsInput}
            onChange={(e) => setSkillsInput(e.target.value)}
            placeholder="Next.js, TypeScript, Supabase, Python, Tailwind CSS"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {parsedSkills.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {parsedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#F5F3FF] px-3 py-1 text-xs font-medium text-[#4F46E5]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-semibold text-gray-800"
          >
            연락 이메일
          </label>
          <input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="profile-github"
            className="block text-sm font-semibold text-gray-800"
          >
            GitHub 주소
          </label>
          <input
            id="profile-github"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/username"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-base text-gray-900 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="min-h-[48px] w-full rounded-full bg-[#4F46E5] px-8 text-base font-semibold text-white shadow-xs transition-colors hover:bg-[#4338CA] disabled:opacity-60 sm:w-auto"
        >
          {isSaving ? "저장 중..." : "프로필 저장"}
        </button>
      </div>
    </form>
  );
}
