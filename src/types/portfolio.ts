export interface Profile {
  id: string;
  name: string;
  headline: string;
  about: string;
  skills: string[];
  email: string;
  github_url: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  period: string;
  role: string;
  tech_tags: string[];
  description: string;
  images: string[];
  github_url: string;
  demo_url: string;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface DailyStat {
  stat_date: string;
  visit_count: number;
  chat_count: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  relatedProjectId?: string | null;
  relatedProjectTitle?: string | null;
  showSuggestions?: boolean;
}
