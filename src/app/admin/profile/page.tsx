import { ProfileForm } from "@/components/ProfileForm";
import { getProfile } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          프로필 수정
        </h1>
        <p className="mt-1 text-base text-gray-600">
          메인 상단 자기소개·기술 스택과 AI 챗봇의 1인칭 답변 기준 정보를 수정합니다.
        </p>
      </div>

      <ProfileForm initialProfile={profile} />
    </div>
  );
}
