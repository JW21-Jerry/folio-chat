import { createServerSupabaseClient } from "./supabase/server";

/**
 * 서버 전용: ADMIN_EMAIL 환경변수와 일치하는지 검사합니다.
 * ADMIN_EMAIL은 절대 NEXT_PUBLIC_ 접두어로 노출하지 않습니다.
 */
export function isAdminEmail(email?: string | null): boolean {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || !email) return false;
  return email.trim().toLowerCase() === adminEmail;
}

export async function getVerifiedAdminUser() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { user: null, isAdmin: false, supabaseConfigured: false };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, isAdmin: false, supabaseConfigured: true };
  }

  return {
    user,
    isAdmin: isAdminEmail(user.email),
    supabaseConfigured: true,
  };
}
