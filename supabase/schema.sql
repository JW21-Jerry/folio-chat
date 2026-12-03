-- ============================================================
-- Folio Chat Supabase Schema & RLS Policies (PRD_ALL.md 기준)
-- Supabase SQL Editor에서 실행하세요.
-- 실행 전 아래 'admin@example.com'을 본인의 실제 ADMIN_EMAIL로 변경하세요!
-- ============================================================

-- 1. profile 테이블 (1행)
CREATE TABLE IF NOT EXISTS public.profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  headline text NOT NULL DEFAULT '',
  about text NOT NULL DEFAULT '',
  skills text[] NOT NULL DEFAULT '{}',
  email text NOT NULL DEFAULT '',
  github_url text NOT NULL DEFAULT ''
);

-- 2. projects 테이블
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  period text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT '',
  tech_tags text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '',
  images text[] NOT NULL DEFAULT '{}',
  github_url text NOT NULL DEFAULT '',
  demo_url text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. daily_stats 테이블 (F6: 일별 방문자 수 및 챗봇 질문 수 - 질문 내용 저장 금지)
CREATE TABLE IF NOT EXISTS public.daily_stats (
  stat_date date PRIMARY KEY DEFAULT CURRENT_DATE,
  visit_count integer NOT NULL DEFAULT 0,
  chat_count integer NOT NULL DEFAULT 0
);

-- 인덱스
CREATE INDEX IF NOT EXISTS idx_projects_featured_sort
  ON public.projects (is_featured DESC, sort_order ASC, created_at DESC);

-- ============================================================
-- Row Level Security (RLS) 설정
-- 'admin@example.com'을 실제 관리자 이메일(ADMIN_EMAIL)로 바꿔주세요.
-- ============================================================

ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_stats ENABLE ROW LEVEL SECURITY;

-- profile 정책: 누구나 읽기, 관리자만 쓰기
DROP POLICY IF EXISTS "profile_select_public" ON public.profile;
CREATE POLICY "profile_select_public"
  ON public.profile FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "profile_insert_admin" ON public.profile;
CREATE POLICY "profile_insert_admin"
  ON public.profile FOR INSERT
  WITH CHECK (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

DROP POLICY IF EXISTS "profile_update_admin" ON public.profile;
CREATE POLICY "profile_update_admin"
  ON public.profile FOR UPDATE
  USING (lower(auth.jwt() ->> 'email') = lower('admin@example.com'))
  WITH CHECK (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

DROP POLICY IF EXISTS "profile_delete_admin" ON public.profile;
CREATE POLICY "profile_delete_admin"
  ON public.profile FOR DELETE
  USING (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

-- projects 정책: 누구나 읽기, 관리자만 쓰기
DROP POLICY IF EXISTS "projects_select_public" ON public.projects;
CREATE POLICY "projects_select_public"
  ON public.projects FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "projects_insert_admin" ON public.projects;
CREATE POLICY "projects_insert_admin"
  ON public.projects FOR INSERT
  WITH CHECK (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

DROP POLICY IF EXISTS "projects_update_admin" ON public.projects;
CREATE POLICY "projects_update_admin"
  ON public.projects FOR UPDATE
  USING (lower(auth.jwt() ->> 'email') = lower('admin@example.com'))
  WITH CHECK (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

DROP POLICY IF EXISTS "projects_delete_admin" ON public.projects;
CREATE POLICY "projects_delete_admin"
  ON public.projects FOR DELETE
  USING (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

-- daily_stats 정책: 관리자만 조회 가능, 카운트 증가는 SECURITY DEFINER RPC 함수로 안전하게 처리
DROP POLICY IF EXISTS "daily_stats_select_admin" ON public.daily_stats;
CREATE POLICY "daily_stats_select_admin"
  ON public.daily_stats FOR SELECT
  USING (lower(auth.jwt() ->> 'email') = lower('admin@example.com'));

-- 일별 방문자 수 증가 함수 (질문 내용 없이 횟수만 카운트)
CREATE OR REPLACE FUNCTION public.increment_daily_visit()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.daily_stats (stat_date, visit_count, chat_count)
  VALUES (CURRENT_DATE, 1, 0)
  ON CONFLICT (stat_date)
  DO UPDATE SET visit_count = public.daily_stats.visit_count + 1;
END;
$$;

-- 일별 챗봇 질문 수 증가 함수 (질문 내용 없이 횟수만 카운트)
CREATE OR REPLACE FUNCTION public.increment_daily_chat()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.daily_stats (stat_date, visit_count, chat_count)
  VALUES (CURRENT_DATE, 0, 1)
  ON CONFLICT (stat_date)
  DO UPDATE SET chat_count = public.daily_stats.chat_count + 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_daily_visit() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_daily_chat() TO anon, authenticated;

-- ============================================================
-- Storage 버킷: project-images (장당 2MB 이하)
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-images',
  'project-images',
  true,
  2097152, -- 2MB
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

DROP POLICY IF EXISTS "project_images_public_read" ON storage.objects;
CREATE POLICY "project_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "project_images_admin_insert" ON storage.objects;
CREATE POLICY "project_images_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'project-images'
    AND lower(auth.jwt() ->> 'email') = lower('admin@example.com')
  );

DROP POLICY IF EXISTS "project_images_admin_update" ON storage.objects;
CREATE POLICY "project_images_admin_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'project-images'
    AND lower(auth.jwt() ->> 'email') = lower('admin@example.com')
  );

DROP POLICY IF EXISTS "project_images_admin_delete" ON storage.objects;
CREATE POLICY "project_images_admin_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'project-images'
    AND lower(auth.jwt() ->> 'email') = lower('admin@example.com')
  );

-- ============================================================
-- 초기 샘플 데이터 (선택 사항: 비어있을 때만 삽입)
-- ============================================================
INSERT INTO public.profile (name, headline, about, skills, email, github_url)
SELECT
  '김진욱',
  '사용자를 먼저 생각하는 주니어 개발자',
  '복잡한 문제를 단순하고 직관적인 웹 경험으로 풀어내는 소프트웨어학과 4학년 개발자입니다. Next.js, TypeScript, Supabase를 중심으로 사용자 중심의 프로덕트를 설계하고 배포해 왔습니다.',
  ARRAY['Next.js', 'TypeScript', 'Supabase', 'Python', 'Tailwind CSS'],
  'jinwook.kim@example.com',
  'https://github.com/jinwookkim'
WHERE NOT EXISTS (SELECT 1 FROM public.profile);

INSERT INTO public.projects (title, summary, period, role, tech_tags, description, images, github_url, demo_url, is_featured, sort_order)
SELECT * FROM (VALUES
  (
    'Folio Chat',
    '방문자가 AI 챗봇에게 개발자 경력과 프로젝트 맥락을 질문할 수 있는 인터랙티브 포트폴리오',
    '2026.09 ~ 2026.10 (6주)',
    '3인 팀 (프론트엔드 2 · 백엔드 1) / 프론트엔드 리드 · UI/UX 설계',
    ARRAY['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    E'## 프로젝트 배경\n정적인 이력서나 노션 페이지는 방문자가 궁금한 기술적 의사결정 과정을 바로 찾기 어렵습니다. Folio Chat은 DB에 저장된 포트폴리오 데이터를 바탕으로 채용 담당자가 궁금한 점을 자연어로 질문하면 근거 프로젝트와 함께 답변하도록 설계했습니다.\n\n## 핵심 구현 내용\n- **AI 포트폴리오 챗봇**: Gemini Flash 모델을 서버 Route Handler에서만 호출해 API 키를 안전하게 보호하고, DB 기반으로 1인칭 답변을 제공합니다.\n- **3중 관리자 접근 제어**: Next.js Middleware, API Route, Supabase RLS 3단계로 관리자 페이지를 안전하게 보호합니다.\n- **모바일 우선 반응형 UI**: 360px 화면에서도 깨지지 않는 1열 카드 레이아웃과 전체화면 챗봇 오버레이를 구현했습니다.\n\n## 트러블슈팅 및 성과\n모바일 Safari에서 하단 플로팅 버튼과 가상 키보드가 겹치는 문제를 `100dvh`와 `VisualViewport` 높이 감지로 해결했으며, 배포 후 평균 체류 시간이 2분 40초로 증가했습니다.',
    ARRAY['/images/projects/folio-chat-1.svg', '/images/projects/folio-chat-2.svg', '/images/projects/folio-chat-3.svg'],
    'https://github.com/jinwookkim/folio-chat',
    'https://folio-chat.vercel.app',
    true,
    1
  ),
  (
    '모자코 타이머',
    '실시간 접속 상태를 공유하며 함께 집중 시간을 기록하는 스터디 룸 웹 서비스',
    '2026.05 ~ 2026.07 (8주)',
    '4인 팀 / 풀스택 개발 · Supabase Realtime 연동',
    ARRAY['Next.js', 'TypeScript', 'Supabase'],
    E'## 프로젝트 배경\n혼자 공부할 때 집중력이 쉽게 흐트러지는 문제를 해결하기 위해, 친구들과 실시간으로 포모도로 타이머를 공유하는 스터디 룸 서비스를 개발했습니다.\n\n## 핵심 구현 내용\n- **Supabase Realtime Presence**: 방에 접속한 멤버의 집중/휴식 상태를 1초 이내로 동기화했습니다.\n- **주간 학습 리포트**: 일별 집중 시간을 집계해 학습 패턴을 시각화했습니다.\n\n## 트러블슈팅 및 성과\n브라우저 백그라운드 탭에서 `setInterval`이 지연되는 문제를 서버 타임스탬프 기반 보정 로직으로 해결하여 오차를 0.2초 이내로 줄였습니다.',
    ARRAY['/images/projects/mozaco-timer.svg'],
    'https://github.com/jinwookkim/mozaco-timer',
    'https://mozaco-timer.vercel.app',
    false,
    2
  ),
  (
    'SQL Lens',
    '자연어 질문을 PostgreSQL 쿼리로 변환하고 테이블 관계를 시각화해 주는 학습 도구',
    '2026.03 ~ 2026.04 (6주)',
    '2인 팀 / 백엔드 · 쿼리 파서 및 시각화 설계',
    ARRAY['Python', 'Next.js', 'TypeScript'],
    E'## 프로젝트 배경\n데이터베이스 수업에서 복잡한 JOIN과 서브쿼리를 직관적으로 이해하기 어려워하는 학생들을 위해 시각적 SQL 학습 도구를 만들었습니다.\n\n## 핵심 구현 내용\n- **ERD 관계 그래프**: 테이블 간 외래 키 관계를 인터랙티브 노드로 시각화했습니다.\n- **안전한 쿼리 실행 샌드박스**: 읽기 전용 트랜잭션에서만 SQL을 검증해 데이터 변조를 차단했습니다.\n\n## 트러블슈팅 및 성과\n교내 데이터베이스 강의 수강생 45명이 시범 사용하여 과제 평균 소요 시간을 30% 단축했습니다.',
    ARRAY['/images/projects/sql-lens.svg'],
    'https://github.com/jinwookkim/sql-lens',
    'https://sql-lens.vercel.app',
    false,
    3
  ),
  (
    'LogPulse',
    '사이드 프로젝트용 API 응답 지연과 에러 로그를 한눈에 추적하는 경량 대시보드',
    '2025.11 ~ 2026.01 (7주)',
    '개인 프로젝트 / 기획 · 풀스택 개발',
    ARRAY['Python', 'Supabase', 'Tailwind CSS'],
    E'## 프로젝트 배경\n소규모 사이드 프로젝트에서 무거운 APM 도구 없이도 API 에러율과 p95 지연 시간을 가볍게 모니터링할 수 있는 대시보드를 개발했습니다.\n\n## 핵심 구현 내용\n- **경량 수집 SDK**: 3줄의 미들웨어 코드로 응답 시간과 상태 코드를 비동기 전송합니다.\n- **에러 스파이크 알림**: 5xx 에러가 급증하면 웹훅으로 즉시 알림을 발송합니다.\n\n## 트러블슈팅 및 성과\n로그 대량 유입 시 DB 쓰기 부하를 배치 버퍼링으로 최적화해 응답 지연을 12ms 이하로 유지했습니다.',
    ARRAY['/images/projects/logpulse.svg'],
    'https://github.com/jinwookkim/logpulse',
    'https://logpulse.vercel.app',
    false,
    4
  ),
  (
    'ClipNote',
    '기술 아티클과 코드 스니펫을 태그로 묶어 빠르게 다시 찾는 개인 북마크 노트',
    '2025.07 ~ 2025.09 (6주)',
    '개인 프로젝트 / 프론트엔드 · 검색 인덱싱',
    ARRAY['Next.js', 'TypeScript', 'Tailwind CSS'],
    E'## 프로젝트 배경\n브라우저 북마크에 쌓인 수백 개의 기술 문서를 다시 찾기 어려워, 코드 스니펫과 태그를 함께 저장하는 개인 지식 관리 앱을 만들었습니다.\n\n## 핵심 구현 내용\n- **즉시 필터링 및 단축키 탐색**: `Cmd+K` 팔레트로 0.1초 이내에 저장한 스니펫을 찾을 수 있습니다.\n- **마크다운 코드 하이라이팅**: 언어별 문법 강조와 원클릭 복사 기능을 제공합니다.\n\n## 트러블슈팅 및 성과\n한글 초성 및 부분 일치 검색 품질을 개선해 개인 데일리 개발 워크플로에서 꾸준히 활용 중입니다.',
    ARRAY['/images/projects/clipnote.svg'],
    'https://github.com/jinwookkim/clipnote',
    'https://clipnote.vercel.app',
    false,
    5
  ),
  (
    '지하철 지금',
    '출퇴근길 자주 타는 역의 실시간 도착 정보와 빠른 환승 칸을 안내하는 웹 앱',
    '2025.03 ~ 2025.05 (8주)',
    '3인 팀 / 프론트엔드 · 모바일 UX 최적화',
    ARRAY['TypeScript', 'Python', 'Supabase'],
    E'## 프로젝트 배경\n출근길 지하철에서 한 손으로 빠르게 다음 열차 도착 시간과 환승 최단 칸을 확인할 수 있는 초경량 모바일 웹 앱을 제작했습니다.\n\n## 핵심 구현 내용\n- **즐겨찾기 역 원탭 조회**: 첫 화면에서 자주 타는 노선의 실시간 도착 카운트다운을 바로 보여줍니다.\n- **공공데이터 캐싱 레이어**: API 호출 한도를 절약하기 위해 15초 단위 서버 캐싱을 적용했습니다.\n\n## 트러블슈팅 및 성과\n모바일 360px 화면에서 한 손 조작성을 높이기 위해 모든 주요 버튼을 하단 엄지 영역과 44px 이상 크기로 재배치했습니다.',
    ARRAY['/images/projects/subway-now.svg'],
    'https://github.com/jinwookkim/subway-now',
    'https://subway-now.vercel.app',
    false,
    6
  )
) AS v(title, summary, period, role, tech_tags, description, images, github_url, demo_url, is_featured, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.projects);
