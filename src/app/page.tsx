import { Suspense } from "react";
import { ChatWidget } from "@/components/ChatWidget";
import { Header } from "@/components/Header";
import { ProfileSection } from "@/components/ProfileSection";
import { ProjectListSection } from "@/components/ProjectListSection";
import { UnauthorizedBanner } from "@/components/UnauthorizedBanner";
import { VisitTracker } from "@/components/VisitTracker";
import { getProfile, getProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, projects] = await Promise.all([getProfile(), getProjects()]);

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <VisitTracker />
      <Suspense fallback={null}>
        <UnauthorizedBanner />
      </Suspense>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <ProfileSection profile={profile} />

        <Suspense fallback={null}>
          <ProjectListSection
            projects={projects}
            preferredTagOrder={profile.skills}
          />
        </Suspense>
      </main>

      <ChatWidget />
    </div>
  );
}
