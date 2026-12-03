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
    .from("projects")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(req: NextRequest) {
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
    title?: string;
    summary?: string;
    period?: string;
    role?: string;
    tech_tags?: string[];
    description?: string;
    images?: string[];
    github_url?: string;
    demo_url?: string;
    is_featured?: boolean;
    sort_order?: number;
  } | null;

  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json(
      { error: "프로젝트 제목은 필수입니다." },
      { status: 400 },
    );
  }

  const payload = {
    title: body.title.trim(),
    summary: (body.summary ?? "").trim(),
    period: (body.period ?? "").trim(),
    role: (body.role ?? "").trim(),
    tech_tags: Array.isArray(body.tech_tags)
      ? body.tech_tags.map((t) => String(t).trim()).filter(Boolean)
      : [],
    description: body.description ?? "",
    images: Array.isArray(body.images)
      ? body.images.map((img) => String(img).trim()).filter(Boolean)
      : [],
    github_url: (body.github_url ?? "").trim(),
    demo_url: (body.demo_url ?? "").trim(),
    is_featured: Boolean(body.is_featured),
    sort_order: Number.isFinite(Number(body.sort_order))
      ? Number(body.sort_order)
      : 0,
  };

  const { data, error } = await supabase
    .from("projects")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ project: data }, { status: 201 });
}
