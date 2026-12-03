import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/AdminHeader";
import { getVerifiedAdminUser } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAdmin, supabaseConfigured } = await getVerifiedAdminUser();

  if (!supabaseConfigured) {
    redirect("/login?reason=setup");
  }

  if (!user) {
    redirect("/login");
  }

  if (!isAdmin) {
    redirect("/?error=unauthorized");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader userEmail={user.email ?? ""} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
