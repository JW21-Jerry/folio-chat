import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAdminUser } from "@/lib/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const { isAdmin, supabaseConfigured } = await getVerifiedAdminUser();
  if (!supabaseConfigured || !isAdmin) {
    return NextResponse.json(
      { error: "관리자 권한이 없습니다." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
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
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json(
      { error: "프로젝트를 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  return NextResponse.json({ project: data });
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const { isAdmin, supabaseConfigured } = await getVerifiedAdminUser();
  if (!supabaseConfigured || !isAdmin) {
    return NextResponse.json(
      { error: "관리자 권한이 없습니다." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase가 설정되지 않았습니다." },
      { status: 503 },
    );
  }

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (!body) {
    return NextResponse.json(
      { error: "잘못된 요청 본문입니다." },
      { status: 400 },
    );
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.title === "string") updates.title = body.title.trim();
  if (typeof body.summary === "string") updates.summary = body.summary.trim();
  if (typeof body.period === "string") updates.period = body.period.trim();
  if (typeof body.role === "string") updates.role = body.role.trim();
  if (Array.isArray(body.tech_tags)) {
    updates.tech_tags = body.tech_tags
      .map((t) => String(t).trim())
      .filter(Boolean);
  }
  if (typeof body.description === "string") {
    updates.description = body.description;
  }
  if (Array.isArray(body.images)) {
    updates.images = body.images.map((i) => String(i).trim()).filter(Boolean);
  }
  if (typeof body.github_url === "string") {
    updates.github_url = body.github_url.trim();
  }
  if (typeof body.demo_url === "string") {
    updates.demo_url = body.demo_url.trim();
  }
  if (typeof body.is_featured === "boolean") {
    updates.is_featured = body.is_featured;
  }
  if (typeof body.sort_order === "number" && Number.isFinite(body.sort_order)) {
    updates.sort_order = body.sort_order;
  }

  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ project: data });
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { isAdmin, supabaseConfigured } = await getVerifiedAdminUser();
  if (!supabaseConfigured || !isAdmin) {
    return NextResponse.json(
      { error: "관리자 권한이 없습니다." },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase가 설정되지 않았습니다." },
      { status: 503 },
    );
  }

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
