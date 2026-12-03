import { createServerSupabaseClient } from "./supabase/server";
import {
  DEFAULT_DAILY_STATS,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
} from "./seed-data";
import type { DailyStat, Profile, Project } from "@/types/portfolio";

function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    if (a.is_featured !== b.is_featured) {
      return a.is_featured ? -1 : 1;
    }
    if (a.sort_order !== b.sort_order) {
      return a.sort_order - b.sort_order;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export async function getProfile(): Promise<Profile> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_PROFILE;
  }

  const { data, error } = await supabase
    .from("profile")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_PROFILE;
  }

  return data as Profile;
}

export async function getProjects(): Promise<Project[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return sortProjects(DEFAULT_PROJECTS);
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) {
    return sortProjects(DEFAULT_PROJECTS);
  }

  return data as Project[];
}

export async function getProjectById(id: string): Promise<Project | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_PROJECTS.find((project) => project.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_PROJECTS.find((project) => project.id === id) ?? null;
  }

  return data as Project;
}

export async function getDailyStats(limit = 14): Promise<DailyStat[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_DAILY_STATS.slice(0, limit);
  }

  const { data, error } = await supabase
    .from("daily_stats")
    .select("stat_date, visit_count, chat_count")
    .order("stat_date", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return [];
  }

  return data as DailyStat[];
}
