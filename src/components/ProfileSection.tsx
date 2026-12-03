import { Mail, Github } from "lucide-react";
import type { Profile } from "@/types/portfolio";

interface ProfileSectionProps {
  profile: Profile;
}

export function ProfileSection({ profile }: ProfileSectionProps) {
  return (
    <section
      aria-labelledby="profile-heading"
      className="pt-8 pb-8 sm:pt-12 sm:pb-10"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1
            id="profile-heading"
            className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
          >
            {profile.name}
          </h1>
          <p className="mt-2 text-base font-medium text-gray-600 sm:text-lg">
            {profile.headline}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label={`이메일 보내기 (${profile.email})`}
              title={profile.email}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-xs transition-colors hover:border-indigo-200 hover:bg-[#F5F3FF] hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
            </a>
          )}
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub 프로필 새 창에서 열기"
              title="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-xs transition-colors hover:border-indigo-200 hover:bg-[#F5F3FF] hover:text-[#4F46E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <Github className="h-5 w-5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {profile.skills.length > 0 && (
        <ul
          aria-label="보유 기술 스택"
          className="mt-5 flex flex-wrap gap-2"
        >
          {profile.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-full bg-[#F5F3FF] px-3.5 py-1.5 text-sm font-medium text-[#4F46E5]"
            >
              {skill}
            </li>
          ))}
        </ul>
      )}

      {profile.about && (
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-gray-600">
          {profile.about}
        </p>
      )}
    </section>
  );
}
