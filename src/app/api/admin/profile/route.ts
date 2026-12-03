import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAdminUser } from "@/lib/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const { isAdmin, supabaseConfigured } = await getVerifiedAdminUser();
  if (!supabaseConfigured || !isAdmin) {
    return NextResponse.json(
      { error: "관리자 권한이 없습니다." },
      { status: 403 },
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase가 설정되지 않았습니다." },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("profile")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}

export async function PUT(req: NextRequest) {
  const { isAdmin, supabaseConfigured } = await getVerifiedAdminUser();
  if (!supabaseConfigured || !isAdmin) {
    return NextResponse.json(
      { error: "관리자 권한이 없습니다." },
      { status: 403 },
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase가 설정되지 않았습니다." },
      { status: 503 },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    name?: string;
    headline?: string;
    about?: string;
    skills?: string[];
    email?: string;
    github_url?: string;
  } | null;

  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json(
      { error: "이름은 필수 입력 항목입니다." },
      { status: 400 },
    );
  }

  const payload = {
    name: body.name.trim(),
    headline: (body.headline ?? "").trim(),
    about: (body.about ?? "").trim(),
    skills: Array.isArray(body.skills)
      ? body.skills.map((s) => String(s).trim()).filter(Boolean)
      : [],
    email: (body.email ?? "").trim(),
    github_url: (body.github_url ?? "").trim(),
  };

  // 기존 profile 행이 있으면 업데이트, 없으면 생성
  const { data: existing } = await supabase
    .from("profile")
    .select("id")
    .limit(1)
    .maybeSingle();

  if (existing?.id) {
    const { data, error } = await supabase
      .from("profile")
      .update(payload)
      .eq("id", existing.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ profile: data });
  }

  const { data, error } = await supabase
    .from("profile")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
